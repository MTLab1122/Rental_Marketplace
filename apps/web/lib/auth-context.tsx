'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { TenantType } from '@rental-peshawar/shared-types';

interface User {
  id: string;
  fullName: string;
  email: string;
  phoneNumber?: string;
  roles: string[];
  tenantType?: TenantType;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  tenantType: TenantType;
  setTenantType: (type: TenantType) => void;
  login: (token: string, user: User) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [tenantType, setTenantTypeState] = useState<TenantType>(TenantType.STUDENT);

  useEffect(() => {
    // Read cached tenant preference and auth session
    if (typeof window !== 'undefined') {
      const savedToken =
        localStorage.getItem('peshawar_token') ||
        localStorage.getItem('accessToken') ||
        localStorage.getItem('token');
      const savedUser = localStorage.getItem('peshawar_user');
      const savedType = localStorage.getItem('peshawar_tenant_type') as TenantType;

      if (savedToken && savedUser) {
        try {
          setToken(savedToken);
          localStorage.setItem('peshawar_token', savedToken);
          localStorage.setItem('accessToken', savedToken);
          localStorage.setItem('token', savedToken);
          const parsed = JSON.parse(savedUser);
          setUser(parsed);
          if (parsed.tenantType) {
            setTenantTypeState(parsed.tenantType);
          }
        } catch {
          // ignore parsing error
        }
      }

      if (savedType) {
        setTenantTypeState(savedType);
      }
    }
  }, []);

  const setTenantType = useCallback((type: TenantType) => {
    setTenantTypeState(type);
    if (typeof window !== 'undefined') {
      localStorage.setItem('peshawar_tenant_type', type);
    }
  }, []);

  const login = useCallback((newToken: string, newUser: User) => {
    setToken(newToken);
    setUser(newUser);
    if (newUser.tenantType) {
      setTenantTypeState(newUser.tenantType);
    }
    if (typeof window !== 'undefined') {
      localStorage.setItem('peshawar_token', newToken);
      localStorage.setItem('accessToken', newToken);
      localStorage.setItem('token', newToken);
      localStorage.setItem('peshawar_user', JSON.stringify(newUser));
      if (newUser.tenantType) {
        localStorage.setItem('peshawar_tenant_type', newUser.tenantType);
      }
    }
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('peshawar_token');
      localStorage.removeItem('accessToken');
      localStorage.removeItem('token');
      localStorage.removeItem('peshawar_user');
    }
  }, []);

  const contextValue = useMemo(
    () => ({
      user,
      token,
      tenantType,
      setTenantType,
      login,
      logout,
      isAuthenticated: !!token,
    }),
    [user, token, tenantType, setTenantType, login, logout],
  );

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
