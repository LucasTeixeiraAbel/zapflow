import Link from 'next/link';
import { ArrowLeft, SearchX } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#0B0F14] text-[#E8EDF2] flex items-center justify-center px-4">
      <div className="max-w-md w-full rounded-2xl bg-[#121923] border border-[#1F2A37] p-8 text-center space-y-5">
        <div className="w-12 h-12 mx-auto rounded-xl bg-[#0B0F14] border border-[#1F2A37] text-[#25D366] flex items-center justify-center">
          <SearchX className="w-6 h-6" strokeWidth={1.8} />
        </div>
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-[#25D366]">Erro 404</p>
          <h1 className="font-display text-2xl font-bold">Página não encontrada</h1>
          <p className="text-sm text-[#9AA7B4]">
            O endereço que você tentou acessar não existe ou foi movido.
          </p>
        </div>
        <Link
          href="/"
          className="min-h-[44px] px-5 inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-[#04130A] text-sm font-bold transition-colors"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={2} />
          <span>Voltar para o início</span>
        </Link>
      </div>
    </div>
  );
}
