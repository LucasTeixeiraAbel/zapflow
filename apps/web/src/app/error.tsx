'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, RotateCcw, Home } from 'lucide-react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Erro inesperado na aplicação:', error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[#0B0F14] text-[#E8EDF2] flex items-center justify-center px-4">
      <div className="max-w-md w-full rounded-2xl bg-[#121923] border border-[#1F2A37] p-8 text-center space-y-5">
        <div className="w-12 h-12 mx-auto rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 flex items-center justify-center">
          <AlertTriangle className="w-6 h-6" strokeWidth={1.8} />
        </div>
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-rose-400">Erro 500</p>
          <h1 className="font-display text-2xl font-bold">Algo deu errado</h1>
          <p className="text-sm text-[#9AA7B4]">
            Tivemos um problema inesperado ao carregar esta tela. Você pode tentar novamente ou voltar ao início.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={() => reset()}
            className="min-h-[44px] px-5 inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-[#04130A] text-sm font-bold transition-colors"
          >
            <RotateCcw className="w-4 h-4" strokeWidth={2} />
            <span>Tentar novamente</span>
          </button>
          <Link
            href="/"
            className="min-h-[44px] px-5 inline-flex items-center justify-center gap-2 rounded-xl border border-[#1F2A37] text-sm font-semibold text-[#E8EDF2] hover:bg-[#0B0F14] transition-colors"
          >
            <Home className="w-4 h-4" strokeWidth={1.8} />
            <span>Início</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
