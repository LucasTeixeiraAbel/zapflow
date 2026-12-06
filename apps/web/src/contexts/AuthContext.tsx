'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '@/lib/api';

export interface User {
  id: string;
  email: string;
  name: string;
}

export interface Tenant {
  id: string;
  name: string;
  role: string;
}

interface AuthContextType {
  user: User | null;
  tenant: Tenant | null;
  isLoading: boolean;
  login: (user: User, tenant: Tenant) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  tenant: null,
  isLoading: true,
  login: () => {},
  logout: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    localStorage.removeItem('zapflow_token');
    sessionStorage.removeItem('zapflow_token');
    api.get('/auth/me')
      .then(({ data }) => {
        setUser(data.user);
        setTenant(data.tenant);
        sessionStorage.setItem('zapflow_user', JSON.stringify(data.user));
        sessionStorage.setItem('zapflow_tenant', JSON.stringify(data.tenant));
      })
      .catch(() => {
        sessionStorage.removeItem('zapflow_user');
        sessionStorage.removeItem('zapflow_tenant');
        setUser(null);
        setTenant(null);
      })
      .finally(() => setIsLoading(false));
  }, []);

  const login = (newUser: User, newTenant: Tenant) => {
    sessionStorage.setItem('zapflow_user', JSON.stringify(newUser));
    sessionStorage.setItem('zapflow_tenant', JSON.stringify(newTenant));
    setUser(newUser);
    setTenant(newTenant);
  };

  const logout = async () => {
    sessionStorage.removeItem('zapflow_user');
    sessionStorage.removeItem('zapflow_tenant');
    setUser(null);
    setTenant(null);
    await api.post('/auth/logout').catch(() => undefined);
    window.location.href = '/login';
  };

  return (
    <AuthContext.Provider value={{ user, tenant, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
