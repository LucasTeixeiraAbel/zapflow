'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Scale, AlertTriangle, CheckCircle2 } from 'lucide-react';

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#0B0F14] text-[#E8EDF2] font-sans py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto bg-[#121923] rounded-2xl p-6 sm:p-10 border border-[#1F2A37]">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-[#1F2A37]">
          <Link
            href="/"
            className="min-h-[44px] inline-flex items-center gap-2 text-sm font-semibold text-[#9AA7B4] hover:text-[#25D366] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.8} />
            <span>Voltar para o início</span>
          </Link>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#25D366] bg-[#25D366]/10 px-3 py-1 rounded-full border border-[#25D366]/25">
            Informações Legais
          </span>
        </div>

        <div className="mt-6 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs sm:text-sm flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 shrink-0 text-amber-400 mt-0.5" strokeWidth={1.8} />
          <p>
            <strong>Aviso importante:</strong> este documento é um modelo inicial para o período de testes e desenvolvimento e <strong>precisa ser revisado por um advogado</strong> antes da comercialização oficial.
          </p>
        </div>

        <div className="mt-8 flex items-center gap-3">
          <div className="p-3 bg-[#25D366]/10 rounded-xl text-[#25D366] border border-[#25D366]/20">
            <Scale className="w-6 h-6" strokeWidth={1.8} />
          </div>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#E8EDF2]">
              Termos de Uso
            </h1>
            <p className="text-xs sm:text-sm text-[#9AA7B4] mt-0.5">
              Responsável: [NOME/CNPJ DO RESPONSÁVEL] • Contato: [E-MAIL DE CONTATO REAL]
            </p>
          </div>
        </div>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#9AA7B4]">
          <section className="space-y-2">
            <h2 className="font-display text-lg font-bold text-[#E8EDF2] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#25D366]" strokeWidth={1.8} />
              1. Objeto e estágio atual do serviço
            </h2>
            <p>
              O ZapFlow é uma ferramenta em desenvolvimento para organização de contatos e envio de campanhas por WhatsApp e e-mail para pequenos negócios. Enquanto estiver em fase de testes/modo simulado, os disparos podem operar em ambiente simulado sem envio real de mensagens, salvo quando o usuário configurar suas próprias credenciais oficiais.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-lg font-bold text-[#E8EDF2] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#25D366]" strokeWidth={1.8} />
              2. Uso aceitável e proibição de spam
            </h2>
            <p>
              O usuário se compromete a enviar mensagens apenas para clientes e contatos que autorizaram receber comunicações (opt-in) ou com base legal válida. É proibido:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Enviar mensagens não solicitadas (spam) ou usar listas compradas de terceiros.</li>
              <li>Enviar conteúdo ilícito, fraudulento, abusivo ou que viole as políticas comerciais da Meta/WhatsApp.</li>
              <li>Tentar explorar falhas, contornar limites de uso ou acessar dados de outras empresas.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-lg font-bold text-[#E8EDF2] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#25D366]" strokeWidth={1.8} />
              3. Planos e cobrança
            </h2>
            <p>
              Atualmente o ZapFlow encontra-se em fase de desenvolvimento e testes, sem cobrança ativa dentro da plataforma. Quando planos pagos forem disponibilizados, valores, limites de envio, forma de pagamento, cancelamento e direito de arrependimento (Art. 49 do Código de Defesa do Consumidor) serão informados de forma clara antes da contratação.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-lg font-bold text-[#E8EDF2] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#25D366]" strokeWidth={1.8} />
              4. Responsabilidades e limitações
            </h2>
            <p>
              O ZapFlow adota medidas de segurança para proteger os dados armazenados, mas não se responsabiliza por bloqueios ou suspensões de números impostos por terceiros (como Meta Platforms ou provedores de e-mail) em decorrência do conteúdo enviado ou de denúncias de destinatários.
            </p>
          </section>
        </div>

        <div className="mt-10 pt-6 border-t border-[#1F2A37] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#9AA7B4]">
          <p>© {new Date().getFullYear()} [NOME/CNPJ DO RESPONSÁVEL] • Contato: [E-MAIL DE CONTATO REAL]</p>
          <Link href="/privacy" className="font-semibold text-[#25D366] hover:underline py-2">
            Ver Política de Privacidade
          </Link>
        </div>
      </div>
    </div>
  );
}
