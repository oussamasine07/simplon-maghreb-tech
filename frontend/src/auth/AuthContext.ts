import { createContext, useContext } from 'react';
import type { User } from '../types';

export interface AuthContextValue {
  /** Utilisateur connecté (null tant qu'il n'est pas chargé ou si déconnecté). */
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth doit être utilisé dans un <AuthProvider>.');
  return context;
}
