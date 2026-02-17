import { supabase } from '../lib/supabase';
import { Session, User, AuthError } from '@supabase/supabase-js';

/**
 * Authentication Service
 * Handles all Supabase authentication operations
 */

/**
 * Sign in anonymously (used during onboarding)
 * @returns Promise with user data or error
 */
export async function signInAnonymously(): Promise<{
  user: User | null;
  session: Session | null;
  error: AuthError | null;
}> {
  try {
    const { data, error } = await supabase.auth.signInAnonymously();
    
    if (error) {
      console.error('❌ Auth Error (signInAnonymously):', error);
      return { user: null, session: null, error };
    }

    console.log('✅ Anonymous sign-in successful:', data.user?.id);
    return { user: data.user, session: data.session, error: null };
  } catch (error) {
    console.error('❌ Unexpected error in signInAnonymously:', error);
    return { 
      user: null, 
      session: null, 
      error: error as AuthError 
    };
  }
}

/**
 * Get the current session
 * @returns Promise with session data
 */
export async function getSession(): Promise<{
  session: Session | null;
  error: AuthError | null;
}> {
  try {
    const { data, error } = await supabase.auth.getSession();
    
    if (error) {
      console.error('❌ Auth Error (getSession):', error);
      return { session: null, error };
    }

    return { session: data.session, error: null };
  } catch (error) {
    console.error('❌ Unexpected error in getSession:', error);
    return { 
      session: null, 
      error: error as AuthError 
    };
  }
}

/**
 * Listen for auth state changes
 * @param callback Function to call when auth state changes
 * @returns Subscription object (call .unsubscribe() to cleanup)
 */
export function onAuthStateChange(
  callback: (event: string, session: Session | null) => void
) {
  const { data: { subscription } } = supabase.auth.onAuthStateChange(
    (event, session) => {
      console.log('🔐 Auth state changed:', event, session?.user?.id || 'no user');
      callback(event, session);
    }
  );

  return subscription;
}

/**
 * Sign out the current user
 * @returns Promise with error if sign out fails
 */
export async function signOut(): Promise<{ error: AuthError | null }> {
  try {
    const { error } = await supabase.auth.signOut();
    
    if (error) {
      console.error('❌ Auth Error (signOut):', error);
      return { error };
    }

    console.log('✅ User signed out successfully');
    return { error: null };
  } catch (error) {
    console.error('❌ Unexpected error in signOut:', error);
    return { error: error as AuthError };
  }
}

/**
 * Get the current user (if signed in)
 * @returns Current user object or null
 */
export async function getCurrentUser(): Promise<User | null> {
  const { session } = await getSession();
  return session?.user || null;
}

