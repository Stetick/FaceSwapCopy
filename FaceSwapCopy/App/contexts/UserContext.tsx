import React, { createContext, useContext, useState, useEffect } from 'react';
import { getSession, onAuthStateChange } from '../services/authService';
import { getUserCredits } from '../services/apiService';

interface UserContextType {
  userId: string | null;
  credits: number;
  isLoading: boolean;
  refreshCredits: () => Promise<void>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [userId, setUserId] = useState<string | null>(null);
  const [credits, setCredits] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const refreshCredits = async () => {
    if (!userId) return;
    
    const userCredits = await getUserCredits(userId);
    setCredits(userCredits);
  };

  useEffect(() => {
    // Get initial session
    getSession().then(({ session }) => {
      setUserId(session?.user?.id || null);
      setIsLoading(false);
    });

    // Listen for auth changes
    const subscription = onAuthStateChange((_event, session) => {
      setUserId(session?.user?.id || null);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (userId) {
      refreshCredits();
    }
  }, [userId]);

  return (
    <UserContext.Provider value={{ userId, credits, isLoading, refreshCredits }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}

