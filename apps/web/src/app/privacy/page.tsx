'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Shield, AlertTriangle, CheckCircle2 } from 'lucide-react';

export default function PrivacyPage() {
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
            LGPD (Lei 13.709/2018)
          </span>
        </div>

        <div className="mt-6 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs sm:text-sm flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 shrink-0 text-amber-400 mt-0.5" strokeWidth={1.8} />
          <p>
            <strong>Aviso importante:</strong> este texto é um modelo inicial para transparência durante a fase de desenvolvimento e <strong>precisa ser revisado por um advogado</strong> antes da operação comercial definitiva.
          </p>
        </div>

        <div className="mt-8 flex items-center gap-3">
          <div className="p-3 bg-[#25D366]/10 rounded-xl text-[#25D366] border border-[#25D366]/20">
            <Shield className="w-6 h-6" strokeWidth={1.8} />
          </div>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#E8EDF2]">
              Política de Privacidade
            </h1>
            <p className="text-xs sm:text-sm text-[#9AA7B4] mt-0.5">
              Responsável pelo tratamento: [NOME/CNPJ DO RESPONSÁVEL] • Contato: [E-MAIL DE CONTATO REAL]
            </p>
          </div>
        </div>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#9AA7B4]">
          <section className="space-y-2">
            <h2 className="font-display text-lg font-bold text-[#E8EDF2] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#25D366]" strokeWidth={1.8} />
              1. Papéis (Controlador e Operador)
            </h2>
            <p>
              Em relação aos contatos cadastrados e às mensagens enviadas, a empresa usuária do ZapFlow atua como <strong className="text-[#E8EDF2]">Controladora</strong> dos dados pessoais, sendo responsável por obter a autorização (opt-in) ou definir a base legal adequada antes de qualquer envio.
            </p>
            <p>
              O responsável pela plataforma ([NOME/CNPJ DO RESPONSÁVEL]) atua como <strong className="text-[#E8EDF2]">Operador</strong> dos dados de destinatários e como <strong className="text-[#E8EDF2]">Controlador</strong> dos dados de cadastro da conta do usuário.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-lg font-bold text-[#E8EDF2] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#25D366]" strokeWidth={1.8} />
              2. Dados coletados e bases legais (Art. 7º da LGPD)
            </h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong className="text-[#E8EDF2]">Dados da conta (nome, e-mail, empresa, hash de senha):</strong> tratados para execução de contrato e procedimentos preliminares (Art. 7º, V) e segurança/prevenção a fraudes.
              </li>
              <li>
                <strong className="text-[#E8EDF2]">Dados de contatos (nome, telefone, e-mail, tags, status de consentimento):</strong> tratados mediante consentimento do titular ou outra base legal definida pelo Controlador (Art. 7º, I ou IX).
              </li>
              <li>
                <strong className="text-[#E8EDF2]">Registros de envio e entrega:</strong> mantidos para execução do serviço e cumprimento de obrigação legal/regulatória quando aplicável (Art. 7º, II e V).
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-lg font-bold text-[#E8EDF2] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#25D366]" strokeWidth={1.8} />
              3. Retenção e descarte de dados
            </h2>
            <p>
              Os dados são mantidos enquanto a conta estiver ativa ou pelo prazo necessário para cumprir obrigações legais, auditoria de consentimento/descadastro (lista de supressão) e exercício regular de direitos. Quando o usuário solicita exclusão da conta ou de um contato, os registros são removidos ou anonimizados, salvo obrigação legal de guarda.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-lg font-bold text-[#E8EDF2] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#25D366]" strokeWidth={1.8} />
              4. Suboperadores e compartilhamento
            </h2>
            <p>
              Para operar a plataforma, determinados dados podem ser processados por provedores essenciais (suboperadores):
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong className="text-[#E8EDF2]">Vercel:</strong> hospedagem da interface web.</li>
              <li><strong className="text-[#E8EDF2]">Provedor de infraestrutura/banco de dados (ex.: Render / PostgreSQL / Redis):</strong> execução da API, filas e armazenamento.</li>
              <li><strong className="text-[#E8EDF2]">Meta Platforms (WhatsApp Cloud API):</strong> entrega de mensagens de WhatsApp quando o canal oficial estiver conectado.</li>
              <li><strong className="text-[#E8EDF2]">Provedor de e-mail (ex.: Brevo):</strong> envio de campanhas de e-mail quando configurado pelo usuário.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-lg font-bold text-[#E8EDF2] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#25D366]" strokeWidth={1.8} />
              5. Transferência internacional de dados
            </h2>
            <p>
              Alguns suboperadores citados podem armazenar ou processar dados fora do Brasil (por exemplo, Estados Unidos ou União Europeia). Nesses casos, a transferência ocorre conforme o Art. 33 da LGPD, utilizando provedores que adotam cláusulas contratuais e medidas técnicas de segurança compatíveis.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-lg font-bold text-[#E8EDF2] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#25D366]" strokeWidth={1.8} />
              6. Sessão e armazenamento
            </h2>
            <p>
              O token JWT da sessão é mantido em cookie HttpOnly, Secure em produção e com política SameSite=Lax, e não fica acessível ao JavaScript do navegador. Preferências de interface podem permanecer salvas no navegador. Não utilizamos cookies de rastreamento publicitário de terceiros.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-lg font-bold text-[#E8EDF2] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#25D366]" strokeWidth={1.8} />
              7. Direitos dos titulares (Art. 18 da LGPD)
            </h2>
            <p>
              O titular pode solicitar confirmação de tratamento, acesso, correção, portabilidade ou eliminação de seus dados, bem como revogar o consentimento (opt-out). Solicitações podem ser enviadas para [E-MAIL DE CONTATO REAL]. Contatos marcados como <code className="text-[#E8EDF2]">OPT_OUT</code> são bloqueados automaticamente nos disparos de campanha.
            </p>
          </section>
        </div>

        <div className="mt-10 pt-6 border-t border-[#1F2A37] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#9AA7B4]">
          <p>© {new Date().getFullYear()} [NOME/CNPJ DO RESPONSÁVEL] • Contato: [E-MAIL DE CONTATO REAL]</p>
          <Link href="/terms" className="font-semibold text-[#25D366] hover:underline py-2">
            Ver Termos de Uso
          </Link>
        </div>
      </div>
    </div>
  );
}
