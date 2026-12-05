'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import {
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  Zap,
  AlertCircle,
  Lock,
  Mail,
  User,
  Building,
  Info,
} from 'lucide-react';

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();

  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [showForgotInfo, setShowForgotInfo] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [devResetUrl, setDevResetUrl] = useState<string | null>(null);

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  useEffect(() => {
    if (searchParams.get('mode') === 'register') {
      setIsRegister(true);
    }
  }, [searchParams]);

  const demoEmail = process.env.NEXT_PUBLIC_DEMO_EMAIL;
  const demoPassword = process.env.NEXT_PUBLIC_DEMO_PASSWORD;
  const hasDemoEnv = Boolean(demoEmail && demoPassword);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMessage(null);

    if (isRegister && !acceptedTerms) {
      setError('Você precisa aceitar os Termos de Uso e a Política de Privacidade para criar sua conta.');
      return;
    }

    setLoading(true);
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
          'Não foi possível entrar. Confira seu e-mail e senha e tente novamente.',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    if (!demoEmail || !demoPassword) return;
    setLoading(true);
    setError(null);
    try {
      try {
        const res = await api.post('/auth/login', {
          email: demoEmail,
          password: demoPassword,
        });
        login(res.data.token, res.data.user, res.data.tenant);
        router.push('/dashboard');
      } catch {
        const res = await api.post('/auth/register', {
          email: demoEmail,
          password: demoPassword,
          name: 'Conta Demonstração',
          companyName: 'Negócio Demonstração',
        });
        login(res.data.token, res.data.user, res.data.tenant);
        router.push('/dashboard');
      }
    } catch (err: any) {
      setError('Erro ao iniciar sessão de demonstração: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleRequestPasswordReset = async () => {
    const targetEmail = (forgotEmail || email).trim();
    if (!targetEmail) {
      setError('Informe seu e-mail para receber o link de recuperação.');
      return;
    }

    setForgotLoading(true);
    setError(null);
    setInfoMessage(null);
    setDevResetUrl(null);
    try {
      const res = await api.post('/auth/forgot-password', { email: targetEmail });
      setInfoMessage(res.data?.message || 'Instruções enviadas.');
      if (res.data?.devResetUrl) {
        setDevResetUrl(res.data.devResetUrl);
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          'Não foi possível solicitar a recuperação de senha agora.',
      );
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0F14] text-[#E8EDF2] flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="sm:mx-auto sm:w-full sm:max-w-md space-y-6">
        <div className="flex justify-between items-center">
          <Link
            href="/"
            className="min-h-[44px] inline-flex items-center gap-2 text-sm font-semibold text-[#9AA7B4] hover:text-[#25D366] transition-colors px-3 rounded-xl border border-[#1F2A37] bg-[#121923]"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.8} />
            <span>Voltar ao início</span>
          </Link>
        </div>

        <div className="text-center space-y-2">
          <div className="w-12 h-12 mx-auto rounded-xl bg-[#25D366] text-[#04130A] flex items-center justify-center">
            <Zap className="w-6 h-6" strokeWidth={2} />
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#E8EDF2]">
            {isRegister ? 'Criar conta no ZapFlow' : 'Entrar no ZapFlow'}
          </h1>
          <p className="text-sm text-[#9AA7B4]">
            Mensagens no WhatsApp e e-mail para pequenos negócios
          </p>
        </div>

        <div className="rounded-2xl p-6 sm:p-8 border border-[#1F2A37] bg-[#121923]">
          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs sm:text-sm flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" strokeWidth={1.8} />
              <span>{error}</span>
            </div>
          )}

          {infoMessage && (
            <div className="mb-5 p-3.5 rounded-xl bg-[#25D366]/10 border border-[#25D366]/30 text-[#25D366] text-xs sm:text-sm flex items-start gap-2.5">
              <Info className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.8} />
              <span>{infoMessage}</span>
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            {isRegister && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-[#9AA7B4] mb-1.5 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-[#25D366]" strokeWidth={1.8} />
                    Seu nome
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex: Maria Silva"
                    className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#0B0F14] border border-[#1F2A37] rounded-xl text-[#E8EDF2] placeholder-[#9AA7B4]/50 text-sm focus:outline-none focus:border-[#25D366]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#9AA7B4] mb-1.5 flex items-center gap-1.5">
                    <Building className="w-3.5 h-3.5 text-[#25D366]" strokeWidth={1.8} />
                    Nome do negócio
                  </label>
                  <input
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Ex: Barbearia do Centro"
                    className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#0B0F14] border border-[#1F2A37] rounded-xl text-[#E8EDF2] placeholder-[#9AA7B4]/50 text-sm focus:outline-none focus:border-[#25D366]"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#9AA7B4] mb-1.5 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-[#25D366]" strokeWidth={1.8} />
                E-mail
              </label>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu@email.com"
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#0B0F14] border border-[#1F2A37] rounded-xl text-[#E8EDF2] placeholder-[#9AA7B4]/50 text-sm focus:outline-none focus:border-[#25D366]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-[#9AA7B4] flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-[#25D366]" strokeWidth={1.8} />
                  Senha
                </label>
                {!isRegister && (
                  <button
                    type="button"
                    onClick={() => setShowForgotInfo(!showForgotInfo)}
                    className="text-xs font-medium text-[#25D366] hover:underline"
                  >
                    Esqueci minha senha
                  </button>
                )}
              </div>
              <input
                type="password"
                required
                minLength={6}
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#0B0F14] border border-[#1F2A37] rounded-xl text-[#E8EDF2] placeholder-[#9AA7B4]/50 text-sm focus:outline-none focus:border-[#25D366]"
              />
            </div>

            {showForgotInfo && !isRegister && (
              <div className="p-3.5 rounded-xl bg-[#0B0F14] border border-[#1F2A37] text-xs text-[#9AA7B4] space-y-2.5">
                <p className="font-semibold text-[#E8EDF2]">Recuperar acesso por e-mail</p>
                <p>Informe o e-mail da sua conta para enviarmos um link de redefinição (válido por 1 hora):</p>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="email"
                    value={forgotEmail || email}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="seu@email.com"
                    className="flex-1 min-h-[40px] px-3 py-2 bg-[#121923] border border-[#1F2A37] rounded-lg text-[#E8EDF2] text-xs focus:outline-none focus:border-[#25D366]"
                  />
                  <button
                    type="button"
                    onClick={handleRequestPasswordReset}
                    disabled={forgotLoading}
                    className="min-h-[40px] px-3.5 rounded-lg bg-[#25D366] hover:bg-[#20bd5a] text-[#04130A] font-bold text-xs disabled:opacity-50"
                  >
                    {forgotLoading ? 'Enviando...' : 'Enviar link'}
                  </button>
                </div>
                {devResetUrl && (
                  <p className="text-[11px] break-all">
                    Link de teste local:{' '}
                    <Link href={devResetUrl} className="text-[#25D366] underline">
                      Abrir redefinição de senha
                    </Link>
                  </p>
                )}
              </div>
            )}

            {isRegister && (
              <label className="flex items-start gap-2.5 text-xs text-[#9AA7B4] cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="mt-0.5 rounded border-[#1F2A37] bg-[#0B0F14] text-[#25D366] focus:ring-[#25D366]"
                />
                <span>
                  Li e concordo com os{' '}
                  <Link href="/terms" className="text-[#25D366] hover:underline">
                    Termos de Uso
                  </Link>{' '}
                  e a{' '}
                  <Link href="/privacy" className="text-[#25D366] hover:underline">
                    Política de Privacidade
                  </Link>
                  .
                </span>
              </label>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[48px] mt-2 px-4 bg-[#25D366] hover:bg-[#20bd5a] text-[#04130A] font-bold text-sm rounded-xl flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
            >
              {loading ? (
                'Processando...'
              ) : isRegister ? (
                <>
                  <span>Criar conta</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={2} />
                </>
              ) : (
                <>
                  <span>Entrar</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={2} />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#1F2A37] flex flex-col gap-3">
            <button
              type="button"
              onClick={() => {
                setIsRegister(!isRegister);
                setError(null);
                setShowForgotInfo(false);
              }}
              className="min-h-[44px] text-xs sm:text-sm text-center text-[#9AA7B4] hover:text-[#E8EDF2] font-medium transition-colors"
            >
              {isRegister
                ? 'Já tem uma conta? Clique para entrar'
                : 'Não tem conta? Criar conta gratuita'}
            </button>

            {hasDemoEnv && (
              <button
                type="button"
                onClick={handleDemoLogin}
                disabled={loading}
                className="w-full min-h-[44px] px-4 bg-[#0B0F14] hover:border-[#25D366]/50 text-[#E8EDF2] text-xs font-semibold rounded-xl border border-[#1F2A37] flex items-center justify-center gap-2 transition-colors"
              >
                <Zap className="w-4 h-4 text-[#25D366]" strokeWidth={1.8} />
                <span>Testar conta de demonstração (modo simulado)</span>
              </button>
            )}
          </div>
        </div>

        <div className="text-center text-xs text-[#9AA7B4] flex items-center justify-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#25D366]" strokeWidth={1.8} />
          <span>Dados separados por empresa</span>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0B0F14] text-[#9AA7B4] flex items-center justify-center text-sm">
          Carregando...
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
