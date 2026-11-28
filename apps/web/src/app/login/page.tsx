'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import {
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  Zap,
  Sparkles,
  AlertCircle,
  Sun,
  Moon,
  Lock,
  Mail,
  User,
  Building,
} from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const { theme, toggleTheme, isDark } = useTheme();
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [companyName, setCompanyName] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (isRegister) {
        const res = await api.post('/auth/register', {
          email,
          password,
          name,
          companyName,
        });
        login(res.data.token, res.data.user, res.data.tenant);
        router.push('/dashboard');
      } else {
        const res = await api.post('/auth/login', {
          email,
          password,
        });
        login(res.data.token, res.data.user, res.data.tenant);
        router.push('/dashboard');
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          'Falha na autenticação. Verifique suas credenciais e tente novamente.',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      const demoEmail = 'demo@zapflow.io';
      const demoPass = 'ZapFlow@2026';
      try {
        const res = await api.post('/auth/login', {
          email: demoEmail,
          password: demoPass,
        });
        login(res.data.token, res.data.user, res.data.tenant);
        router.push('/dashboard');
      } catch {
        const res = await api.post('/auth/register', {
          email: demoEmail,
          password: demoPass,
          name: 'Lucas Gerente',
          companyName: 'ZapFlow Comércio Demo',
        });
        login(res.data.token, res.data.user, res.data.tenant);
        router.push('/dashboard');
      }
    } catch (err: any) {
      setError('Erro ao iniciar sessão demo: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans selection:bg-purple-500 selection:text-white transition-colors duration-500 bg-slate-50 dark:bg-black text-slate-800 dark:text-slate-100">
      {/* Luzes Difusas de Fundo (Ambience Orbs idênticos à Landing Page) */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div
          className={`absolute -top-32 -left-32 w-96 h-96 rounded-full blur-[130px] transition-all duration-700 ${
            isDark ? 'bg-purple-600/30' : 'bg-purple-400/25'
          }`}
        />
        <div
          className={`absolute top-1/3 -right-32 w-[32rem] h-[32rem] rounded-full blur-[150px] transition-all duration-700 ${
            isDark ? 'bg-blue-600/25' : 'bg-blue-300/25'
          }`}
        />
        <div
          className={`absolute bottom-10 left-1/4 w-80 h-80 rounded-full blur-[130px] transition-all duration-700 ${
            isDark ? 'bg-emerald-500/20' : 'bg-emerald-300/20'
          }`}
        />
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md z-10 px-4">
        {/* Top bar de navegação interna */}
        <div className="flex justify-between items-center mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 hover:text-purple-600 dark:hover:text-purple-400 transition-colors px-3 py-1.5 rounded-full border border-slate-200/80 dark:border-white/10 bg-white/60 dark:bg-white/[0.05] backdrop-blur-xl"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Voltar ao Início</span>
          </Link>

          <button
            onClick={toggleTheme}
            title={`Mudar para modo ${isDark ? 'claro' : 'escuro'}`}
            className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 rounded-full transition-all border border-slate-200/80 dark:border-white/10 bg-white/60 dark:bg-white/[0.05] backdrop-blur-xl"
          >
            {isDark ? <Sun className="w-4 h-4 text-yellow-400" /> : <Moon className="w-4 h-4 text-purple-600" />}
          </button>
        </div>

        {/* Header Central com Logo 3D Glow */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center">
            <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-emerald-400 flex items-center justify-center text-white text-3xl font-black shadow-[0_0_35px_rgba(168,85,247,0.5)]">
              ⚡
            </div>
          </div>
          <div>
            <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">
              ZapFlow
            </h1>
            <p className="text-xs font-bold uppercase tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-purple-500 via-pink-500 to-emerald-400 mt-0.5">
              Enterprise Communication SaaS
            </p>
          </div>
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md z-10 px-4">
        {/* Cartão Glassmorphic Central */}
        <div className="relative rounded-3xl p-7 sm:p-10 border border-slate-200/80 dark:border-white/10 bg-white/70 dark:bg-black/60 backdrop-blur-2xl shadow-[0_10px_50px_rgba(168,85,247,0.15)] dark:shadow-[0_0_50px_rgba(168,85,247,0.2)]">
          {error && (
            <div className="mb-6 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-300 text-xs font-medium flex items-start gap-3 backdrop-blur-md">
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-500 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            {isRegister && (
              <>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-purple-500" />
                    Seu Nome Completo
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex: Lucas Silva"
                    className="w-full px-4 py-3 bg-white/80 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 rounded-2xl text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all backdrop-blur-md shadow-inner"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <Building className="w-3.5 h-3.5 text-purple-500" />
                    Nome da Empresa
                  </label>
                  <input
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Ex: Minha Loja Oficial"
                    className="w-full px-4 py-3 bg-white/80 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 rounded-2xl text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all backdrop-blur-md shadow-inner"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-purple-500" />
                E-mail Corporativo
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu@empresa.com"
                className="w-full px-4 py-3 bg-white/80 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 rounded-2xl text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all backdrop-blur-md shadow-inner"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-purple-500" />
                Senha de Acesso
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 bg-white/80 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 rounded-2xl text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all backdrop-blur-md shadow-inner"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-3 py-3.5 px-4 bg-gradient-to-r from-purple-600 via-indigo-600 to-emerald-500 hover:opacity-95 text-white font-black text-sm uppercase tracking-wider rounded-2xl shadow-[0_0_25px_rgba(168,85,247,0.35)] flex items-center justify-center gap-2 transition-all duration-300 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
            >
              {loading ? (
                'Processando...'
              ) : isRegister ? (
                <>
                  Criar Espaço Enterprise <ArrowRight className="w-4 h-4" />
                </>
              ) : (
                <>
                  Acessar Plataforma <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Opções Auxiliares e Modo Demo */}
          <div className="mt-6 pt-6 border-t border-slate-200/80 dark:border-white/10 flex flex-col gap-3">
            <button
              type="button"
              onClick={() => setIsRegister(!isRegister)}
              className="text-xs text-center text-slate-500 dark:text-slate-400 hover:text-purple-600 dark:hover:text-purple-400 font-bold uppercase tracking-wider transition-colors"
            >
              {isRegister
                ? 'Já tem uma conta? Clique para entrar'
                : 'Não tem conta? Cadastre sua empresa em 1 minuto'}
            </button>

            <button
              type="button"
              onClick={handleDemoLogin}
              disabled={loading}
              className="w-full py-3 px-4 bg-white/60 dark:bg-white/[0.04] hover:bg-white dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 text-xs font-bold uppercase tracking-wider rounded-2xl border border-slate-200/80 dark:border-white/10 flex items-center justify-center gap-2 transition-all backdrop-blur-xl shadow-sm"
            >
              <Zap className="w-4 h-4 text-amber-400" />
              Acesso Rápido de Demonstração
            </button>
          </div>
        </div>

        {/* Badge de Segurança Criptográfica */}
        <div className="mt-6 text-center text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center justify-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          <span>Isolamento Multi-Tenant por Criptografia & JWT</span>
        </div>
      </div>
    </div>
  );
}