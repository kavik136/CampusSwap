import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { api } from '../services/api';
import { AuthSession, Profile } from '../types';

interface AuthContextValue {
  session: AuthSession | null;
  loading: boolean;
  isDemoMode: boolean;
  favouriteIds: Set<string>;
  unreadNotifications: number;
  unreadMessages: number;
  login: (email: string, password: string) => Promise<void>;
  signup: (payload: {
    fullName: string;
    email: string;
    password: string;
    department: string;
    academicYear: Profile['academic_year'];
  }) => Promise<{ needsVerification: boolean }>;
  logout: () => Promise<void>;
  quickSwitchDemoUser: (userId: string) => void;
  refreshBadges: () => Promise<void>;
  refreshSession: () => Promise<void>;
  toggleFavourite: (listingId: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [favouriteIds, setFavouriteIds] = useState<Set<string>>(new Set());
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [unreadMessages, setUnreadMessages] = useState(0);

  const loadBadges = useCallback(async (userId: string | undefined) => {
    if (!userId) {
      setFavouriteIds(new Set());
      setUnreadNotifications(0);
      setUnreadMessages(0);
      return;
    }
    try {
      const [favs, notifs, convs] = await Promise.all([
        api.getFavouriteIds(userId),
        api.getNotifications(userId),
        api.getConversations(userId),
      ]);
      setFavouriteIds(new Set(favs));
      setUnreadNotifications(notifs.filter((n) => !n.is_read).length);
      setUnreadMessages(convs.reduce((acc, c) => acc + c.unread_count, 0));
    } catch {
      // ignore badge fetch errors
    }
  }, []);

  const refreshSession = useCallback(async () => {
    try {
      const sess = await api.getSession();
      setSession(sess);
      await loadBadges(sess?.userId);
    } finally {
      setLoading(false);
    }
  }, [loadBadges]);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  const refreshBadges = useCallback(async () => {
    await loadBadges(session?.userId);
  }, [loadBadges, session?.userId]);

  const login = async (email: string, password: string) => {
    const sess = await api.login(email, password);
    setSession(sess);
    await loadBadges(sess.userId);
  };

  const signup = async (payload: {
    fullName: string;
    email: string;
    password: string;
    department: string;
    academicYear: Profile['academic_year'];
  }) => {
    const res = await api.signup(payload);
    if (res.session) {
      setSession(res.session);
      await loadBadges(res.session.userId);
    }
    return { needsVerification: res.needsVerification };
  };

  const logout = async () => {
    await api.logout();
    setSession(null);
    setFavouriteIds(new Set());
    setUnreadNotifications(0);
    setUnreadMessages(0);
  };

  const quickSwitchDemoUser = (userId: string) => {
    const sess = api.quickSwitchDemoUser(userId);
    setSession(sess);
    void loadBadges(sess.userId);
    toast.success(`Switched to demo account: ${sess.profile.full_name}`);
  };

  const toggleFavourite = async (listingId: string): Promise<boolean> => {
    if (!session) {
      toast.error('Please sign in to save items to your favourites.');
      return false;
    }
    const added = await api.toggleFavourite(session.userId, listingId);
    setFavouriteIds((prev) => {
      const next = new Set(prev);
      if (added) next.add(listingId);
      else next.delete(listingId);
      return next;
    });
    toast.success(added ? 'Saved to your favourites' : 'Removed from favourites');
    return added;
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        loading,
        isDemoMode: true,
        favouriteIds,
        unreadNotifications,
        unreadMessages,
        login,
        signup,
        logout,
        quickSwitchDemoUser,
        refreshBadges,
        refreshSession,
        toggleFavourite,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
