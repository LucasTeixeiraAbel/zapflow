'use client';

import React from 'react';
import Link from 'next/link';
import { CheckCircle2, Circle, ArrowRight } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';

interface OnboardingChecklistProps {
  hasChannelConfigured: boolean;
  hasContacts: boolean;
  hasCampaigns: boolean;
}

export function OnboardingChecklist({
  hasChannelConfigured,
  hasContacts,
  hasCampaigns,
}: OnboardingChecklistProps) {
  const { accentColor } = useTheme();

  if (hasChannelConfigured && hasContacts && hasCampaigns) {
    return null;
  }

  const steps = [
    {
      title: '1. Conectar canal de envio',
      description: 'Use o modo simulado ou conecte a API oficial da Meta / Brevo.',
      done: hasChannelConfigured,
      href: '/whatsapp',
      cta: 'Configurar canal',
    },
    {
      title: '2. Importar contatos',
      description: 'Adicione manualmente ou suba sua planilha CSV padronizada.',
      done: hasContacts,
      href: '/contacts',
      cta: 'Ir para contatos',
    },
    {
      title: '3. Criar primeira campanha',
      description: 'Escolha um modelo pronto e acompanhe entregas e respostas.',
      done: hasCampaigns,
      href: '/campaigns',
      cta: 'Criar campanha',
    },
  ];

  return (
    <div className="rounded-2xl bg-white/70 dark:bg-black/40 backdrop-blur-2xl border border-slate-200/80 dark:border-white/10 p-5 sm:p-6 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-display font-bold text-base text-slate-900 dark:text-white">
            Primeiros passos no ZapFlow
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Complete os 3 passos para testar sua primeira campanha.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {steps.map((step) => (
          <div
            key={step.title}
            className="rounded-xl p-4 bg-white/60 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/10 flex flex-col justify-between gap-3"
          >
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                {step.done ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: accentColor.hex }} />
                ) : (
                  <Circle className="w-4 h-4 shrink-0 text-slate-400" />
                )}
                <span className="text-xs font-bold text-slate-900 dark:text-white">
                  {step.title}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">{step.description}</p>
            </div>
            <Link
              href={step.href}
              className="text-xs font-bold inline-flex items-center gap-1 hover:underline"
              style={{ color: accentColor.hex }}
            >
              <span>{step.done ? 'Revisar' : step.cta}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
