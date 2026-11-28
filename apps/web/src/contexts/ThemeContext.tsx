'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

export type Theme = 'light' | 'dark';

export interface AccentColor {
  id: string;
  name: string;
  category: string;
  hex: string;
  gradient: string;
  haloClass: string;
  description: string;
}

export const ACCENT_COLORS: AccentColor[] = [
  {
    id: 'cyber-purple',
    name: 'Cyber Purple',
    category: 'Série Neon Hi-Tech',
    hex: '#a855f7',
    gradient: 'from-purple-600 via-indigo-600 to-purple-600',
    haloClass: 'from-purple-500/30 via-indigo-500/20 to-pink-500/10',
    description: 'Reflexos iridescentes em púrpura profundo com iluminação volumétrica para alta performance multicanal.',
  },
  {
    id: 'forest-emerald',
    name: 'Forest Emerald',
    category: 'Edição Bio-Sintética',
    hex: '#10b981',
    gradient: 'from-emerald-600 via-teal-600 to-emerald-600',
    haloClass: 'from-emerald-500/30 via-teal-500/20 to-transparent',
    description: 'Estrutura verde esmeralda com máxima fidelidade na entrega de mensagens e foco em conformidade.',
  },
  {
    id: 'ocean-blue',
    name: 'Ocean Blue',
    category: 'Série Acústica Marinha',
    hex: '#2563eb',
    gradient: 'from-blue-600 via-cyan-600 to-blue-600',
    haloClass: 'from-blue-600/30 via-cyan-500/20 to-transparent',
    description: 'Tonalidade azul cobalto inspirada em profundidades oceânicas com isolamento de sinal estéreo imersivo.',
  },
  {
    id: 'obsidian-orange',
    name: 'Original Obsidian',
    category: 'Edição Especial Titânio',
    hex: '#f97316',
    gradient: 'from-orange-600 via-amber-600 to-red-600',
    haloClass: 'from-orange-500/25 via-red-500/20 to-orange-500/10',
    description: 'Chassi em titânio fosco com acentos quentes de cobre vulcânico e ressonância de impacto.',
  },
  {
    id: 'midnight-black',
    name: 'Midnight Black',
    category: 'Elegância Minimalista',
    hex: '#38bdf8',
    gradient: 'from-slate-700 via-slate-800 to-slate-900',
    haloClass: 'from-cyan-500/20 via-blue-500/15 to-transparent',
    description: 'Acabamento cerâmico ultraescuro com amortecimento de vibrações e anéis luminescentes.',
  },
  {
    id: 'rose-gold',
    name: 'Rose Gold',
    category: 'Linha Luxo & Design',
    hex: '#f43f5e',
    gradient: 'from-pink-500 via-rose-600 to-pink-600',
    haloClass: 'from-rose-500/30 via-pink-500/20 to-transparent',
    description: 'Folheado em liga nobre de ouro rosa com acabamento de alta maciez térmica.',
  },
];

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
  isDark: boolean;
  accentColor: AccentColor;
  setAccentColor: (accent: AccentColor) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>('dark');
  const [accentColor, setAccentColorState] = useState<AccentColor>(ACCENT_COLORS[0]); // Cyber Purple padrão
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // 1. Lê preferência salva no localStorage ou preferência do SO
    const savedTheme = localStorage.getItem('zapflow_theme') as Theme | null;
    let initialTheme: Theme = 'dark';

    if (savedTheme === 'light' || savedTheme === 'dark') {
      initialTheme = savedTheme;
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
      initialTheme = 'light';
    }

    setThemeState(initialTheme);
    applyThemeClass(initialTheme);

    // 2. Lê cor de acento salva
    const savedAccentId = localStorage.getItem('zapflow_accent_id');
    if (savedAccentId) {
      const found = ACCENT_COLORS.find((c) => c.id === savedAccentId);
      if (found) {
        setAccentColorState(found);
      }
    }

    setMounted(true);
  }, []);

  const applyThemeClass = (t: Theme) => {
    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      if (t === 'dark') {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    }
  };

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
    localStorage.setItem('zapflow_theme', newTheme);
    applyThemeClass(newTheme);
  };

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
  };

  const setAccentColor = (accent: AccentColor) => {
    setAccentColorState(accent);
    localStorage.setItem('zapflow_accent_id', accent.id);
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        toggleTheme,
        setTheme,
        isDark: theme === 'dark',
        accentColor,
        setAccentColor,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme deve ser usado dentro de um ThemeProvider');
  }
  return context;
}
