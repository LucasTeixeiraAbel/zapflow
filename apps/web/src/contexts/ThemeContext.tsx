'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

export type Theme = 'light' | 'dark';

export interface AccentColor {
  id: string;
  name: string;
  category: string;
  hex: string;
  hexSecondary: string;
  glowRgba: string;
  gradient: string;
  haloClass: string;
  description: string;
}

export const ACCENT_COLORS: AccentColor[] = [
  {
    id: 'cyber-purple',
    name: 'Cyber Purple',
    category: 'Série Neon Hi-Tech',
    hex: '#9333ea',
    hexSecondary: '#4f46e5',
    glowRgba: 'rgba(147, 51, 234, 0.35)',
    gradient: 'from-purple-600 via-indigo-600 to-purple-600',
    haloClass: 'from-purple-500/30 via-indigo-500/20 to-pink-500/10',
    description: 'Tons em púrpura profundo e índigo para alta legibilidade no painel.',
  },
  {
    id: 'forest-emerald',
    name: 'Forest Emerald',
    category: 'Edição WhatsApp',
    hex: '#10b981',
    hexSecondary: '#0d9488',
    glowRgba: 'rgba(16, 185, 129, 0.35)',
    gradient: 'from-emerald-600 via-teal-600 to-emerald-600',
    haloClass: 'from-emerald-500/30 via-teal-500/20 to-transparent',
    description: 'Verde esmeralda alinhado ao WhatsApp com foco em clareza.',
  },
  {
    id: 'ocean-blue',
    name: 'Ocean Blue',
    category: 'Série Oceânica',
    hex: '#2563eb',
    hexSecondary: '#0891b2',
    glowRgba: 'rgba(37, 99, 235, 0.35)',
    gradient: 'from-blue-600 via-cyan-600 to-blue-600',
    haloClass: 'from-blue-600/30 via-cyan-500/20 to-transparent',
    description: 'Azul cobalto e ciano para visual limpo e corporativo.',
  },
  {
    id: 'obsidian-orange',
    name: 'Original Sunset',
    category: 'Edição Quente',
    hex: '#ea580c',
    hexSecondary: '#d97706',
    glowRgba: 'rgba(234, 88, 12, 0.35)',
    gradient: 'from-orange-600 via-amber-600 to-red-600',
    haloClass: 'from-orange-500/25 via-red-500/20 to-orange-500/10',
    description: 'Laranja e âmbar com alto contraste para ações principais.',
  },
  {
    id: 'midnight-black',
    name: 'Midnight Cyan',
    category: 'Elegância Minimalista',
    hex: '#0284c7',
    hexSecondary: '#334155',
    glowRgba: 'rgba(2, 132, 199, 0.35)',
    gradient: 'from-slate-700 via-slate-800 to-slate-900',
    haloClass: 'from-cyan-500/20 via-blue-500/15 to-transparent',
    description: 'Grafite escuro com acento azul celeste para baixa fadiga visual.',
  },
  {
    id: 'rose-gold',
    name: 'Rose Gold',
    category: 'Linha Luxo & Design',
    hex: '#e11d48',
    hexSecondary: '#db2777',
    glowRgba: 'rgba(225, 29, 72, 0.35)',
    gradient: 'from-pink-500 via-rose-600 to-pink-600',
    haloClass: 'from-rose-500/30 via-pink-500/20 to-transparent',
    description: 'Rosa intenso e ouro rosado com contraste nítido em claro ou escuro.',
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

function applyAccentVariables(accent: AccentColor) {
  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    root.style.setProperty('--zf-accent', accent.hex);
    root.style.setProperty('--zf-accent-2', accent.hexSecondary);
    root.style.setProperty('--zf-accent-glow', accent.glowRgba);
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>('dark');
  const [accentColor, setAccentColorState] = useState<AccentColor>(ACCENT_COLORS[0]);

  useEffect(() => {
    const savedTheme = localStorage.getItem('zapflow_theme') as Theme | null;
    let initialTheme: Theme = 'dark';

    if (savedTheme === 'light' || savedTheme === 'dark') {
      initialTheme = savedTheme;
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
      initialTheme = 'light';
    }

    setThemeState(initialTheme);
    applyThemeClass(initialTheme);

    const savedAccentId = localStorage.getItem('zapflow_accent_id');
    const found = savedAccentId ? ACCENT_COLORS.find((c) => c.id === savedAccentId) : null;
    const initialAccent = found || ACCENT_COLORS[0];
    setAccentColorState(initialAccent);
    applyAccentVariables(initialAccent);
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
    applyAccentVariables(accent);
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
