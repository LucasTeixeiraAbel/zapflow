'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, HelpCircle, Mail, Activity, CheckCircle2, AlertTriangle } from 'lucide-react';
import { api } from '@/lib/api';

const FAQS = [
  {
    q: 'Posso enviar mensagens para qualquer lista de telefones?',
    a: 'Não. Você deve enviar apenas para clientes que autorizaram receber mensagens do seu negócio (opt-in). Quem responder SAIR ou PARAR é bloqueado automaticamente.',
  },
  {
    q: 'Como funciona o modo simulado?',
    a: 'No modo simulado você testa o cadastro de contatos, importação de CSV e criação de campanhas sem enviar mensagens reais e sem gastar nada.',
  },
  {
    q: 'Por que não usamos QR Code não oficial em produção?',
    a: 'Conexões não oficiais por QR Code violam os termos da Meta e podem causar o banimento do número da sua empresa. Para envios reais, utilizamos apenas a WhatsApp Cloud API oficial.',
  },
  {
    q: 'Preciso pagar a Meta por mensagem enviada?',
    a: 'Na WhatsApp Cloud API oficial, a Meta cobra por mensagem entregue conforme a categoria (Marketing ou Utilidade). Mensagens de atendimento respondidas ao cliente têm franquia gratuita mensal conforme regras da Meta.',
  },
];

export default function SupportPage() {
  const [apiStatus, setApiStatus] = useState<'checking' | 'ok' | 'down'>('checking');

  useEffect(() => {
    api
      .get('/health')
      .then((res) => {
        setApiStatus(res.data?.status === 'ok' ? 'ok' : 'down');
      })
      .catch(() => setApiStatus('down'));
  }, []);

  return (
    <div className="min-h-screen bg-[#0B0F14] text-[#E8EDF2] font-sans py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="min-h-[44px] inline-flex items-center gap-2 text-sm font-semibold text-[#9AA7B4] hover:text-[#25D366] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar para o início</span>
          </Link>
        </div>

        <div className="rounded-2xl bg-[#121923] border border-[#1F2A37] p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-[#25D366]/10 text-[#25D366] border border-[#25D366]/20">
              <HelpCircle className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold">Suporte, FAQ e Status</h1>
              <p className="text-sm text-[#9AA7B4]">
                Respostas diretas para dúvidas comuns sobre o funcionamento do ZapFlow.
              </p>
            </div>
          </div>

          {/* Status simples */}
          <div className="rounded-xl bg-[#0B0F14] border border-[#1F2A37] p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Activity className="w-5 h-5 text-[#25D366]" />
              <div>
                <p className="text-sm font-semibold">Status da API e Banco de Dados</p>
                <p className="text-xs text-[#9AA7B4]">Verificação em tempo real</p>
              </div>
            </div>
            {apiStatus === 'checking' ? (
              <span className="text-xs text-[#9AA7B4]">Verificando...</span>
            ) : apiStatus === 'ok' ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#25D366]">
                <CheckCircle2 className="w-4 h-4" />
                Operacional
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400">
                <AlertTriangle className="w-4 h-4" />
                Indisponível ou hibernando
              </span>
            )}
          </div>

          {/* FAQ */}
          <div className="space-y-4">
            <h2 className="font-display text-lg font-bold">Perguntas frequentes</h2>
            <div className="grid grid-cols-1 gap-4">
              {FAQS.map((item) => (
                <div
                  key={item.q}
                  className="rounded-xl bg-[#0B0F14] border border-[#1F2A37] p-5 space-y-1.5"
                >
                  <h3 className="font-semibold text-sm text-[#E8EDF2]">{item.q}</h3>
                  <p className="text-sm text-[#9AA7B4] leading-relaxed">{item.a}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Contato */}
          <div className="rounded-xl bg-[#0B0F14] border border-[#1F2A37] p-5 flex items-center gap-3">
            <Mail className="w-5 h-5 text-[#25D366] shrink-0" />
            <div className="text-sm text-[#9AA7B4]">
              <strong className="text-[#E8EDF2]">Contato e suporte:</strong> [E-MAIL DE CONTATO REAL]
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
