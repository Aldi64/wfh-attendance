import { createContext, useContext } from 'react';
import type { Employee, Role } from './types';

export interface AuthState {
  user: Employee | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<Employee>;
  logout: () => void;
}

export const AuthContext = createContext<AuthState | null>(null);

export const homeFor = (role: Role) =>
  role === 'HRD_ADMIN' ? '/admin/employees' : '/clock-in';

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
