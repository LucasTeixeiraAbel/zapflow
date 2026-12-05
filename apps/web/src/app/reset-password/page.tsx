'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { ArrowLeft, Lock, CheckCircle2, AlertCircle, Zap } from 'lucide-react';
import { api } from '@/lib/api';

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get('token') || '';

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!token) {
      setError('Link de recuperação inválido ou incompleto.');
      return;
    }

    if (password.length < 8 || !/[a-zA-Z]/.test(password) || !/\d/.test(password)) {
      setError('A senha deve ter no mínimo 8 caracteres, incluindo letra e número.');
      return;
    }

    if (password !== confirmPassword) {
      setError('As senhas digitadas não conferem.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/auth/reset-password', {
        token,
        newPassword: password,
      });
      setSuccess(true);
      setTimeout(() => router.push('/login'), 2500);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          'Token inválido ou expirado. Solicite um novo link na tela de login.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0F14] text-[#E8EDF2] flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="sm:mx-auto sm:w-full sm:max-w-md space-y-6">
        <Link
          href="/login"
          className="min-h-[44px] inline-flex items-center gap-2 text-sm font-semibold text-[#9AA7B4] hover:text-[#25D366] transition-colors px-3 rounded-xl border border-[#1F2A37] bg-[#121923]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar para o login</span>
        </Link>

        <div className="text-center space-y-2">
          <div className="w-12 h-12 mx-auto rounded-xl bg-[#25D366] text-[#04130A] flex items-center justify-center">
            <Zap className="w-6 h-6" strokeWidth={2} />
          </div>
          <h1 className="font-display text-2xl font-bold">Criar nova senha</h1>
          <p className="text-sm text-[#9AA7B4]">
            Escolha uma senha com pelo menos 8 caracteres, com letras e números.
          </p>
        </div>

        <div className="rounded-2xl p-6 sm:p-8 border border-[#1F2A37] bg-[#121923]">
          {error && (
            <div className="mb-4 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs sm:text-sm flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {success ? (
            <div className="text-center space-y-4 py-2">
              <CheckCircle2 className="w-10 h-10 text-[#25D366] mx-auto" />
              <p className="text-sm font-semibold text-[#E8EDF2]">
                Senha redefinida com sucesso!
              </p>
              <p className="text-xs text-[#9AA7B4]">
                Redirecionando para a tela de login...
              </p>
              <Link
                href="/login"
                className="min-h-[44px] px-5 inline-flex items-center justify-center rounded-xl bg-[#25D366] text-[#04130A] text-sm font-bold"
              >
                Ir para o login agora
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#9AA7B4] mb-1.5 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-[#25D366]" />
                  Nova senha
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#0B0F14] border border-[#1F2A37] rounded-xl text-[#E8EDF2] text-sm focus:outline-none focus:border-[#25D366]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#9AA7B4] mb-1.5 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-[#25D366]" />
                  Confirmar nova senha
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#0B0F14] border border-[#1F2A37] rounded-xl text-[#E8EDF2] text-sm focus:outline-none focus:border-[#25D366]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[48px] bg-[#25D366] hover:bg-[#20bd5a] text-[#04130A] font-bold text-sm rounded-xl transition-colors disabled:opacity-50"
              >
                {loading ? 'Salvando...' : 'Salvar nova senha'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0B0F14] text-[#9AA7B4] flex items-center justify-center text-sm">
          Carregando...
        </div>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}
