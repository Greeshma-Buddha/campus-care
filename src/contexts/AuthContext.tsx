import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { User as SupabaseUser } from '@supabase/supabase-js';
import { useToast } from '@/hooks/use-toast';

export type UserRole = 'student' | 'admin' | 'coordinator' | 'department' | 'transport_head' | 'library_head' | 'discipline' | 'hod' | 'staff';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  rollNo?: string;
  employeeId?: string;
  department: string;
  year?: string;
  hostel?: string;
  departmentId?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string; name?: string }>;
  register: (data: Partial<User> & { password: string }) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { toast } = useToast();

  const fetchProfile = useCallback(async (userId: string, email: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error && error.code !== 'PGRST116' && !error.message?.includes('Lock broken')) {
        console.error('Error fetching profile:', error);
      }

      if (data) {
        setUser({
          id: userId,
          email: email,
          name: data.full_name || '',
          role: data.role || 'student',
          rollNo: data.roll_number || '',
          employeeId: data.employee_id || '',
          department: data.department || '',
          year: data.year || '',
          hostel: data.hostel || '',
          departmentId: data.department_id || ''
        });
      } else {
        // Fallback user if profile row doesn't exist yet but auth does
        // Important for the brief moment during registration, before upsert
        setUser({
          id: userId,
          email: email,
          name: '',
          role: 'student',
          rollNo: '',
          employeeId: '',
          department: '',
          year: '',
          hostel: ''
        });
      }
    } catch (e: any) {
      if (e?.message?.includes('Lock broken by another request') || e?.name === 'AbortError') {
        console.warn('Skipping redundant auth profile fetch (lock broken)');
        return;
      }
      console.error('Unexpected error in fetchProfile:', e);
    } finally {
      // Direct state update instead of setTimeout to avoid React update batched flushing issues
      // which can cause the blank screen on strict mode if multiple timeouts fire.
      setLoading(false);
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      await fetchProfile(session.user.id, session.user.email!);
    }
  }, [fetchProfile]);

  useEffect(() => {
    // Initial fetch
    const initAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        await fetchProfile(session.user.id, session.user.email!);
      } else {
        setUser(null);
        setLoading(false);
      }
    };
    initAuth();

    // Listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_OUT') {
        setUser(null);
        setLoading(false);
        localStorage.clear();
        sessionStorage.clear();
        navigate('/login');
      } else if (event === 'SIGNED_IN' && session?.user) {
        await fetchProfile(session.user.id, session.user.email!);
      }
    });

    return () => subscription.unsubscribe();
  }, [fetchProfile]);

  const login = async (email: string, password: string) => {
    try {
      const { data: authData, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) return { success: false, error: error.message };

      let name = '';
      if (authData.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('full_name')
          .eq('id', authData.user.id)
          .single();
        if (profile) name = profile.full_name;
      }
      return { success: true, name };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const register = async (data: Partial<User> & { password: string }) => {
    try {
      // 1. Create Auth User
      let authDataResult;
      let authErrorResult;

      const res = await supabase.auth.signUp({
        email: data.email!,
        password: data.password,
      });
      authDataResult = res.data;
      authErrorResult = res.error;

      // Handle "User already registered" specifically for orphaned auth accounts
      if (authErrorResult && authErrorResult.message === 'User already registered') {
        const { data: existingProfile } = await supabase
          .from('profiles')
          .select('id')
          .eq('email', data.email!)
          .single();

        if (existingProfile) {
          // Both auth and profile exist -> True duplicate
          return { success: false, error: '❌ Already registered. Please login.' };
        } else {
          // Auth exists, but profile doesn't -> Orphaned Auth Account
          console.log("Found orphaned auth account. Attempting to clean up...");

          await supabase.rpc('delete_orphaned_auth_user', { target_email: data.email! });

          // Retry the signup now that the orphaned auth is cleared
          const retryRes = await supabase.auth.signUp({
            email: data.email!,
            password: data.password,
          });

          authDataResult = retryRes.data;
          authErrorResult = retryRes.error;

          if (authErrorResult) {
            return { success: false, error: authErrorResult.message };
          }
        }
      } else if (authErrorResult) {
        return { success: false, error: authErrorResult.message };
      }

      if (authDataResult.user) {
        console.log("Saving user profile for", data.name);

        // 2. Insert Profile Data Atomically
        const { error: profileError } = await supabase
          .from('profiles')
          .insert({
            id: authDataResult.user.id,
            full_name: data.name,
            email: data.email,
            roll_number: data.rollNo,
            employee_id: data.employeeId,
            department: data.department,
            year: data.year,
            hostel_or_dayscholar: data.hostel,
            role: data.role || 'student'
          });

        // 3. Rollback Action if Profile save fails
        if (profileError) {
          console.error("Profile setup failed, rolling back auth:", profileError);
          // Delete auth user so they aren't stuck halfway registered
          await supabase.rpc('delete_orphaned_auth_user', { target_email: data.email! });

          return { success: false, error: 'Registration failed during profile setup. Please try again.' };
        }
      }
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const logout = async () => {
    await supabase.auth.signOut({ scope: 'global' });
    setUser(null);
    localStorage.clear();
    sessionStorage.clear();
    navigate('/login');
  };

  const updateProfile = async (data: Partial<User>) => {
    if (!user) return;
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: data.name,
          department: data.department,
          hostel: data.hostel,
          year: data.year
        })
        .eq('id', user.id);

      if (error) throw error;

      setUser(prev => prev ? { ...prev, ...data } : null);
      toast({ title: 'Profile Updated', description: 'Your info has been saved.' });
    } catch (err: any) {
      toast({ title: 'Update failed', description: err.message, variant: 'destructive' });
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateProfile, refreshProfile }}>
      {loading ? (
        <div className="flex items-center justify-center min-h-screen bg-background">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : children}
    </AuthContext.Provider>
  );
};

