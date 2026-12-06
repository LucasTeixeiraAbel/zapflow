'use client';

import React from 'react';
import Link from 'next/link';
import {
  Zap,
  Upload,
  Send,
  BarChart3,
  Plug,
  Users,
  CheckCircle2,
  Scissors,
  Wrench,
  Store,
  ArrowRight,
  Clock,
  MessageSquare,
} from 'lucide-react';

const MOCK_RECIPIENTS = [
  { name: 'Marcos Oliveira', phone: '11 98765-4321', status: 'Lida', badge: 'text-[#25D366] bg-[#25D366]/10 border-[#25D366]/30' },
  { name: 'Juliana Costa', phone: '11 97654-3210', status: 'Entregue', badge: 'text-sky-300 bg-sky-500/10 border-sky-500/30' },
  { name: 'Ricardo Santos', phone: '11 96543-2109', status: 'Respondeu', badge: 'text-amber-300 bg-amber-500/10 border-amber-500/30' },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#0B0F14] text-[#E8EDF2] font-sans">
      {/* 1. Barra superior */}
      <header className="sticky top-0 z-50 bg-[#0B0F14]/90 backdrop-blur-md border-b border-[#1F2A37]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 min-h-[44px]">
            <span className="w-9 h-9 rounded-xl bg-[#25D366] text-[#04130A] flex items-center justify-center">
              <Zap className="w-5 h-5" strokeWidth={2} />
            </span>
            <span className="font-display font-bold text-lg tracking-tight text-[#E8EDF2]">
              ZapFlow
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#9AA7B4]">
            <a href="#como-funciona" className="hover:text-[#E8EDF2] transition-colors py-2">
              Como funciona
            </a>
            <a href="#recursos" className="hover:text-[#E8EDF2] transition-colors py-2">
              Recursos
            </a>
            <Link href="/terms" className="hover:text-[#E8EDF2] transition-colors py-2">
              Informações legais
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/login"
              className="min-h-[44px] px-4 inline-flex items-center justify-center rounded-xl border border-[#1F2A37] text-sm font-semibold text-[#E8EDF2] hover:bg-[#121923] transition-colors"
            >
              Entrar
            </Link>
            <Link
              href="/login?mode=register"
              className="min-h-[44px] px-4 inline-flex items-center justify-center rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-[#04130A] text-sm font-bold transition-colors"
            >
              Criar conta
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* 2. Bloco principal (duas colunas) */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-16 sm:pt-20 sm:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#121923] border border-[#1F2A37] text-xs font-semibold tracking-wider text-[#25D366]">
                PARA PEQUENOS NEGÓCIOS
              </div>

              <h1 className="font-display font-bold text-3xl sm:text-5xl leading-[1.12] tracking-tight text-[#E8EDF2]">
                Organize campanhas para trazer seus clientes de volta.
              </h1>

              <p className="text-base sm:text-lg text-[#9AA7B4] leading-relaxed">
                Importe contatos autorizados, prepare suas mensagens e acompanhe campanhas simuladas ou conectadas.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                <Link
                  href="/login?mode=register"
                  className="min-h-[48px] px-6 inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-[#04130A] text-sm font-bold transition-colors"
                >
                  <span>Criar conta</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={2} />
                </Link>
                <a
                  href="#como-funciona"
                  className="min-h-[48px] px-6 inline-flex items-center justify-center rounded-xl border border-[#1F2A37] bg-[#121923] hover:border-[#2e3d50] text-[#E8EDF2] text-sm font-semibold transition-colors"
                >
                  Ver como funciona
                </a>
              </div>

              <div className="space-y-1.5 pt-1">
                <p className="text-sm text-[#9AA7B4] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#25D366] shrink-0" strokeWidth={1.8} />
                  <span>Teste no modo simulado, sem enviar mensagens reais.</span>
                </p>
                <p className="text-xs text-[#9AA7B4]/80 flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 shrink-0" strokeWidth={1.8} />
                  <span>Envios automáticos dependem da configuração e validação dos provedores oficiais.</span>
                </p>
              </div>
            </div>

            {/* Mockup do painel à direita (abaixo no celular) */}
            <div className="lg:col-span-6">
              <div className="rounded-2xl bg-[#121923] border border-[#1F2A37] p-5 sm:p-6 shadow-2xl space-y-5">
                <div className="flex items-center justify-between gap-2 border-b border-[#1F2A37] pb-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#9AA7B4]">
                      Campanha de retorno
                    </p>
                    <p className="font-display font-bold text-base text-[#E8EDF2] mt-0.5">
                      Clientes sumidos há 30 dias
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-md bg-[#0B0F14] border border-[#1F2A37] text-[11px] font-medium text-[#9AA7B4]">
                    Exemplo ilustrativo
                  </span>
                </div>

                {/* Contadores */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-xl bg-[#0B0F14] border border-[#1F2A37] p-3.5">
                    <p className="text-xs text-[#9AA7B4]">Enviadas</p>
                    <p className="font-display font-bold text-2xl text-[#E8EDF2] mt-1">120</p>
                  </div>
                  <div className="rounded-xl bg-[#0B0F14] border border-[#1F2A37] p-3.5">
                    <p className="text-xs text-[#9AA7B4]">Entregues</p>
                    <p className="font-display font-bold text-2xl text-[#25D366] mt-1">114</p>
                  </div>
                  <div className="rounded-xl bg-[#0B0F14] border border-[#1F2A37] p-3.5">
                    <p className="text-xs text-[#9AA7B4]">Respostas</p>
                    <p className="font-display font-bold text-2xl text-[#E8EDF2] mt-1">18</p>
                  </div>
                </div>

                {/* Barra de progresso */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-[#9AA7B4]">
                    <span>Progresso da entrega</span>
                    <span className="font-semibold text-[#E8EDF2]">95%</span>
                  </div>
                  <div className="h-2 rounded-full bg-[#0B0F14] overflow-hidden border border-[#1F2A37]">
                    <div className="h-full w-[95%] rounded-full bg-[#25D366]" />
                  </div>
                </div>

                {/* 3 linhas de contatos */}
                <div className="space-y-2">
                  {MOCK_RECIPIENTS.map((item) => (
                    <div
                      key={item.phone}
                      className="flex items-center justify-between gap-3 rounded-xl bg-[#0B0F14] border border-[#1F2A37] px-3.5 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#E8EDF2] truncate">{item.name}</p>
                        <p className="text-xs text-[#9AA7B4] font-mono">{item.phone}</p>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold border shrink-0 ${item.badge}`}
                      >
                        {item.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Tudo o que você precisa para avisar seus clientes */}
        <section id="recursos" className="border-t border-[#1F2A37] bg-[#0B0F14]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
            <div className="max-w-2xl mb-10">
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#E8EDF2]">
                Tudo o que você precisa para avisar seus clientes
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="rounded-2xl bg-[#121923] border border-[#1F2A37] p-6 space-y-3">
                <div className="w-11 h-11 rounded-xl bg-[#25D366]/10 border border-[#25D366]/20 text-[#25D366] flex items-center justify-center">
                  <Upload className="w-5 h-5" strokeWidth={1.8} />
                </div>
                <h3 className="font-display font-bold text-lg text-[#E8EDF2]">
                  Importe seus contatos
                </h3>
                <p className="text-sm text-[#9AA7B4] leading-relaxed">
                  Envie sua lista em CSV. Cada telefone é conferido e padronizado automaticamente antes do envio.
                </p>
              </div>

              <div className="rounded-2xl bg-[#121923] border border-[#1F2A37] p-6 space-y-3">
                <div className="w-11 h-11 rounded-xl bg-[#25D366]/10 border border-[#25D366]/20 text-[#25D366] flex items-center justify-center">
                  <Send className="w-5 h-5" strokeWidth={1.8} />
                </div>
                <h3 className="font-display font-bold text-lg text-[#E8EDF2]">
                  Organize campanhas por canal
                </h3>
                <p className="text-sm text-[#9AA7B4] leading-relaxed">
                  Teste em modo simulado ou use o envio assistido pelo WhatsApp. Envios automáticos dependem da integração oficial configurada.
                </p>
              </div>

              <div className="rounded-2xl bg-[#121923] border border-[#1F2A37] p-6 space-y-3">
                <div className="w-11 h-11 rounded-xl bg-[#25D366]/10 border border-[#25D366]/20 text-[#25D366] flex items-center justify-center">
                  <BarChart3 className="w-5 h-5" strokeWidth={1.8} />
                </div>
                <h3 className="font-display font-bold text-lg text-[#E8EDF2]">
                  Acompanhe os resultados
                </h3>
                <p className="text-sm text-[#9AA7B4] leading-relaxed">
                  Acompanhe os resultados informados pelo provedor. No modo simulado, os status são apenas demonstração.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Como funciona em 3 passos */}
        <section id="como-funciona" className="border-t border-[#1F2A37] bg-[#0B0F14]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
            <div className="max-w-2xl mb-10">
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#E8EDF2]">
                Como funciona
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="rounded-2xl bg-[#121923] border border-[#1F2A37] p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#25D366]">
                    Passo 1
                  </span>
                  <Plug className="w-5 h-5 text-[#9AA7B4]" strokeWidth={1.8} />
                </div>
                <h3 className="font-display font-bold text-lg text-[#E8EDF2]">
                  Configure ou simule um canal
                </h3>
                <p className="text-sm text-[#9AA7B4] leading-relaxed">
                  Comece pelo modo simulado. Para envio automático, configure e valide as credenciais do provedor.
                </p>
              </div>

              <div className="rounded-2xl bg-[#121923] border border-[#1F2A37] p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#25D366]">
                    Passo 2
                  </span>
                  <Users className="w-5 h-5 text-[#9AA7B4]" strokeWidth={1.8} />
                </div>
                <h3 className="font-display font-bold text-lg text-[#E8EDF2]">
                  Importe os contatos
                </h3>
                <p className="text-sm text-[#9AA7B4] leading-relaxed">
                  Cadastre manualmente ou suba sua planilha CSV com nome, telefone e e-mail dos clientes.
                </p>
              </div>

              <div className="rounded-2xl bg-[#121923] border border-[#1F2A37] p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#25D366]">
                    Passo 3
                  </span>
                  <MessageSquare className="w-5 h-5 text-[#9AA7B4]" strokeWidth={1.8} />
                </div>
                <h3 className="font-display font-bold text-lg text-[#E8EDF2]">
                  Revise e acompanhe
                </h3>
                <p className="text-sm text-[#9AA7B4] leading-relaxed">
                  Revise os contatos com consentimento antes de iniciar. Os status simulados não representam entrega real.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Para quem é */}
        <section className="border-t border-[#1F2A37] bg-[#0B0F14]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
            <div className="max-w-2xl mb-10">
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#E8EDF2]">
                Para quem é
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="rounded-2xl bg-[#121923] border border-[#1F2A37] p-6 space-y-3">
                <div className="w-11 h-11 rounded-xl bg-[#0B0F14] border border-[#1F2A37] text-[#25D366] flex items-center justify-center">
                  <Scissors className="w-5 h-5" strokeWidth={1.8} />
                </div>
                <h3 className="font-display font-bold text-lg text-[#E8EDF2]">
                  Barbearias e salões
                </h3>
                <p className="text-sm text-[#9AA7B4] leading-relaxed">
                  Chame de volta clientes que sumiram e lembre horários disponíveis na semana.
                </p>
              </div>

              <div className="rounded-2xl bg-[#121923] border border-[#1F2A37] p-6 space-y-3">
                <div className="w-11 h-11 rounded-xl bg-[#0B0F14] border border-[#1F2A37] text-[#25D366] flex items-center justify-center">
                  <Wrench className="w-5 h-5" strokeWidth={1.8} />
                </div>
                <h3 className="font-display font-bold text-lg text-[#E8EDF2]">
                  Prestadores de serviço
                </h3>
                <p className="text-sm text-[#9AA7B4] leading-relaxed">
                  Acompanhe orçamentos enviados sem esquecer de responder quem pediu preço.
                </p>
              </div>

              <div className="rounded-2xl bg-[#121923] border border-[#1F2A37] p-6 space-y-3">
                <div className="w-11 h-11 rounded-xl bg-[#0B0F14] border border-[#1F2A37] text-[#25D366] flex items-center justify-center">
                  <Store className="w-5 h-5" strokeWidth={1.8} />
                </div>
                <h3 className="font-display font-bold text-lg text-[#E8EDF2]">
                  Lojas
                </h3>
                <p className="text-sm text-[#9AA7B4] leading-relaxed">
                  Avise promoções, reposição de estoque e novidades para quem autorizou receber.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 6. Chamada final */}
        <section className="border-t border-[#1F2A37] bg-[#0B0F14]">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 sm:py-20 text-center space-y-6">
            <h2 className="font-display font-bold text-2xl sm:text-4xl text-[#E8EDF2]">
              Comece a testar hoje
            </h2>
            <p className="text-base text-[#9AA7B4] max-w-xl mx-auto">
              Crie sua conta gratuitamente para testar os fluxos no modo simulado.
            </p>
            <div>
              <Link
                href="/login?mode=register"
                className="min-h-[48px] px-7 inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-[#04130A] text-sm font-bold transition-colors"
              >
                <span>Criar conta</span>
                <ArrowRight className="w-4 h-4" strokeWidth={2} />
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* 7. Rodapé */}
      <footer className="border-t border-[#1F2A37] bg-[#0B0F14]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[#9AA7B4]">
          <p>© {new Date().getFullYear()} ZapFlow</p>
          <div className="flex flex-wrap items-center gap-6">
            <Link href="/terms" className="hover:text-[#E8EDF2] transition-colors py-2">
              Informações legais
            </Link>
            <Link href="/privacy" className="hover:text-[#E8EDF2] transition-colors py-2">
              Privacidade
            </Link>
            <Link href="/support" className="hover:text-[#E8EDF2] transition-colors py-2">
              Contato e suporte
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
