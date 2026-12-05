'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  Send,
  Smartphone,
  Sliders,
  LogOut,
  Building2,
  ShieldCheck,
  Menu,
  X,
  Sun,
  Moon,
  Sparkles,
  Zap,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, tenant, logout } = useAuth();
  const { theme, toggleTheme, isDark, accentColor } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Não renderiza a casca do Dashboard nas páginas públicas
  if (
    pathname === '/' ||
    pathname === '/login' ||
    pathname === '/reset-password' ||
    pathname === '/terms' ||
    pathname === '/privacy' ||
    pathname === '/support'
  ) {
    return <>{children}</>;
  }

  const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/contacts', label: 'Contatos & Opt-Out', icon: Users },
    { href: '/campaigns', label: 'Campanhas & Disparos', icon: Send },
    { href: '/whatsapp', label: 'Canais de Envio', icon: Smartphone },
    { href: '/settings', label: 'Ajustes & Tema', icon: Sliders },
  ];

  const handleNavClick = () => {
    setMobileMenuOpen(false);
  };

  return (
    <div className="relative min-h-screen font-sans selection:bg-purple-500 selection:text-white transition-colors duration-500 bg-slate-50 dark:bg-black text-slate-800 dark:text-slate-100 flex flex-col md:flex-row overflow-x-hidden">
      {/* Luzes Difusas de Fundo Globais respondendo ao tema selecionado */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div
          className="absolute -top-32 -left-32 w-96 h-96 rounded-full blur-[130px] transition-all duration-700 opacity-25"
          style={{ backgroundColor: accentColor.hex }}
        />
        <div
          className="absolute top-1/3 -right-32 w-[32rem] h-[32rem] rounded-full blur-[150px] transition-all duration-700 opacity-20"
          style={{ backgroundColor: accentColor.hexSecondary }}
        />
      </div>

      {/* Top Header Mobile com Glassmorphism */}
      <header className="md:hidden bg-white/70 dark:bg-black/60 backdrop-blur-2xl border-b border-slate-200/80 dark:border-white/10 px-4 py-3 flex items-center justify-between sticky top-0 z-30 shadow-sm">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-emerald-400 flex items-center justify-center text-white font-bold text-sm shadow-[0_0_15px_rgba(168,85,247,0.4)]">
            ⚡
          </div>
          <div>
            <span className="font-extrabold text-base tracking-tight text-slate-900 dark:text-white">ZapFlow</span>
            <span className="block text-[10px] font-semibold text-purple-600 dark:text-purple-400 -mt-0.5 uppercase tracking-wider">
              {tenant?.name || 'Enterprise'}
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleTheme}
            title={`Mudar para modo ${isDark ? 'claro' : 'escuro'}`}
            className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 rounded-xl transition-all border border-slate-200/60 dark:border-white/10 backdrop-blur-md"
          >
            {isDark ? <Sun className="w-4 h-4 text-yellow-400" /> : <Moon className="w-4 h-4 text-purple-600" />}
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 rounded-xl transition-all border border-slate-200/60 dark:border-white/10"
            aria-label="Abrir menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Backdrop para Menu Mobile */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
        />
      )}

      {/* Sidebar Lateral Flutuante com Glassmorphism Ultra Premium */}
      <aside
        className={`fixed md:sticky top-0 left-0 bottom-0 z-40 w-72 md:w-64 bg-white/70 dark:bg-black/60 backdrop-blur-2xl border-r border-slate-200/80 dark:border-white/10 flex flex-col justify-between shadow-xl md:shadow-none transform transition-transform duration-300 ease-in-out ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        } h-screen`}
      >
        <div className="overflow-y-auto">
          {/* Logo e Nome */}
          <div className="p-6 border-b border-slate-200/60 dark:border-white/10 flex items-center justify-between">
            <Link href="/dashboard" className="flex items-center gap-3 group">
              <div
                className="w-10 h-10 rounded-2xl flex items-center justify-center text-white font-black text-xl group-hover:scale-105 transition-transform duration-300"
                style={{
                  background: `linear-gradient(135deg, ${accentColor.hex}, ${accentColor.hexSecondary})`,
                  boxShadow: `0 4px 20px ${accentColor.glowRgba}`,
                }}
              >
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <span className="font-black text-xl tracking-tight text-slate-900 dark:text-white block">
                  ZapFlow
                </span>
                <span
                  className="block text-[10px] font-bold uppercase tracking-widest"
                  style={{ color: accentColor.hex }}
                >
                  Pequenos Negócios
                </span>
              </div>
            </Link>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="md:hidden p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cartão de Espaço de Trabalho Ativo (Glass Card) */}
          <div className="p-4 mx-3 my-4 bg-white/50 dark:bg-white/[0.03] backdrop-blur-xl border border-slate-200/80 dark:border-white/10 rounded-2xl shadow-sm">
            <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
              <Building2 className="w-3.5 h-3.5 text-purple-500" />
              <span>Espaço de Trabalho</span>
            </div>
            <div className="font-extrabold text-sm text-slate-900 dark:text-white truncate mt-1">
              {tenant?.name || 'Minha Empresa'}
            </div>
            <div className="flex items-center gap-1.5 mt-2 text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 dark:bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 rounded-full w-fit">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              WhatsApp & E-mail Ativos
            </div>
          </div>

          {/* Links de Navegação com Glow e Gradiente */}
          <nav className="px-3 space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={handleNavClick}
                  style={
                    isActive
                      ? {
                          background: `linear-gradient(90deg, ${accentColor.hex}, ${accentColor.hexSecondary})`,
                          boxShadow: `0 4px 18px ${accentColor.glowRgba}`,
                        }
                      : undefined
                  }
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 ${
                    isActive
                      ? 'text-white border border-white/20'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-white/[0.05] border border-transparent'
                  }`}
                >
                  <Icon
                    className="w-4 h-4"
                    style={!isActive ? { color: accentColor.hex } : undefined}
                  />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Rodapé da Sidebar */}
        <div className="p-4 border-t border-slate-200/60 dark:border-white/10 bg-white/40 dark:bg-black/30 backdrop-blur-xl space-y-3">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 px-1 uppercase tracking-wider">
            <Link href="/terms" className="hover:text-purple-500 transition-colors">Termos</Link>
            <span>•</span>
            <Link href="/privacy" className="hover:text-purple-500 transition-colors">Privacidade</Link>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 dark:border-white/10">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-500 to-indigo-500 flex items-center justify-center text-white text-xs font-bold uppercase flex-shrink-0 shadow-sm">
                {user?.name ? user.name.substring(0, 2) : 'US'}
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">{user?.name || 'Usuário'}</p>
                <p className="text-[10px] text-slate-400 truncate">{user?.email || 'admin@zapflow.io'}</p>
              </div>
            </div>
            <button
              onClick={logout}
              title="Sair da conta"
              className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 rounded-xl transition-colors flex-shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Conteúdo Principal com Top Header Frosted Glass */}
      <main className="flex-1 overflow-y-auto pb-20 md:pb-8 relative z-10">
        <header className="hidden md:flex bg-white/60 dark:bg-black/40 backdrop-blur-2xl border-b border-slate-200/80 dark:border-white/10 px-8 py-3.5 items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-full bg-white/60 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 text-slate-600 dark:text-slate-300 flex items-center gap-2 backdrop-blur-md shadow-sm">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              Tenant ID: <span className="font-mono text-purple-600 dark:text-purple-400">{tenant?.id?.substring(0, 8)}...</span>
            </span>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={toggleTheme}
              title={`Mudar para modo ${isDark ? 'claro' : 'escuro'}`}
              className="px-3.5 py-1.5 rounded-full border border-slate-200/80 dark:border-white/10 bg-white/60 dark:bg-white/[0.05] backdrop-blur-xl text-slate-700 dark:text-slate-200 hover:border-purple-500/50 hover:bg-white dark:hover:bg-white/10 transition-all flex items-center gap-2 text-xs font-bold uppercase tracking-wider shadow-sm"
            >
              {isDark ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-yellow-400" />
                  <span>Modo Claro</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-purple-600" />
                  <span>Modo Escuro</span>
                </>
              )}
            </button>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-purple-400" />
              LGPD & Multicanal
            </span>
          </div>
        </header>

        <div className="p-4 sm:p-6 md:p-8 max-w-7xl mx-auto">{children}</div>
      </main>

      {/* Bottom Navigation Bar Exclusiva para Celulares com Glassmorphism */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/80 dark:bg-black/70 backdrop-blur-2xl border-t border-slate-200/80 dark:border-white/10 px-2 py-2 flex items-center justify-around z-30 shadow-lg">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all ${
                isActive
                  ? 'text-purple-600 dark:text-purple-400 bg-purple-500/10'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label.split(' ')[0]}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}