'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { OnboardingChecklist } from '@/components/OnboardingChecklist';
import {
  Send,
  CheckCircle,
  Eye,
  Users,
  Smartphone,
  TrendingUp,
  PlusCircle,
  RefreshCw,
  ShieldCheck,
  ChevronRight,
  Sparkles,
  Radio,
} from 'lucide-react';

export default function DashboardPage() {
  const { tenant } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchDashboard = async () => {
    try {
      const res = await api.get('/analytics/dashboard');
      setData(res.data);
    } catch (err) {
      console.error('Erro ao carregar dashboard', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
    const interval = setInterval(fetchDashboard, 5000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 to-emerald-400 flex items-center justify-center text-white shadow-[0_0_25px_rgba(168,85,247,0.4)] animate-pulse">
            <RefreshCw className="w-6 h-6 animate-spin" />
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
            Sincronizando Métricas em Tempo Real...
          </p>
        </div>
      </div>
    );
  }

  const { contacts, messages, recentCampaigns, whatsapp } = data || {
    contacts: { total: 0, optIn: 0, optOut: 0, consentRate: 100 },
    messages: {
      totalMessages: 0,
      sentMessages: 0,
      deliveredMessages: 0,
      readMessages: 0,
      failedMessages: 0,
      deliveryRate: 0,
      readRate: 0,
    },
    recentCampaigns: [],
    whatsapp: {
      provider: 'SIMULATED',
      status: 'CONNECTED',
      qualityRating: 'GREEN',
      phone: '+55 11 98888-7777',
    },
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Cabeçalho da Página com Boas-Vindas e Ações */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 mb-2">
            <Sparkles className="w-3 h-3" />
            Visão Geral de Engajamento
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white">
            Painel Geral de Campanhas
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Acompanhe campanhas e contatos. Os resultados dependem do canal configurado.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              setRefreshing(true);
              fetchDashboard();
            }}
            disabled={refreshing}
            className="p-2.5 rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white/70 dark:bg-white/[0.04] hover:bg-white dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 text-xs font-bold uppercase tracking-wider transition-all backdrop-blur-xl shadow-sm flex items-center gap-2"
            title="Atualizar dados"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-purple-500' : ''}`} />
            <span>Atualizar</span>
          </button>

          <Link
            href="/campaigns"
            className="zf-accent-bg px-4 py-2.5 rounded-2xl hover:opacity-95 text-white text-xs font-black uppercase tracking-wider shadow-lg flex items-center gap-2 transition-all hover:scale-[1.02]"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Nova Campanha</span>
          </Link>
        </div>
      </div>

      {whatsapp.provider === 'SIMULATED' && (
        <div className="rounded-2xl border border-amber-300 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-950/30 px-4 py-3 text-sm text-amber-900 dark:text-amber-200" role="status">
          <strong>Modo simulado ativo.</strong> Os envios e indicadores deste canal são demonstrações; nenhuma mensagem real é enviada.
          <Link href="/whatsapp" className="ml-1 font-semibold underline underline-offset-2">Configurar canal</Link>
        </div>
      )}

      {/* Banner de Status da Conexão WhatsApp / Canais (Luxury Glass Card) */}
      <div className="relative overflow-hidden rounded-3xl p-5 sm:p-6 bg-white/70 dark:bg-black/40 backdrop-blur-2xl border border-slate-200/80 dark:border-white/10 shadow-[0_10px_40px_rgba(168,85,247,0.06)] dark:shadow-[0_0_40px_rgba(168,85,247,0.12)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="zf-accent-bg absolute top-0 left-0 right-0 h-1 opacity-80" />

        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-white shadow-[0_0_20px_rgba(16,185,129,0.4)] flex-shrink-0">
            <Smartphone className="w-6 h-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white">
                Canal: {whatsapp.phone}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                {whatsapp.provider === 'SIMULATED'
                  ? 'Simulador Ativo'
                  : 'Meta Cloud API'}
              </span>
            </div>
            {whatsapp.provider === 'SIMULATED' ? (
              <p className="text-xs text-amber-700 dark:text-amber-300 mt-0.5">
                Canal de demonstração; qualidade e entrega reais não estão disponíveis.
              </p>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1.5">
                <span>Qualidade da linha:</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-extrabold uppercase">
                  {whatsapp.qualityRating}
                </span>
              </p>
            )}
          </div>
        </div>

        <Link
          href="/whatsapp"
          className="text-xs font-bold uppercase tracking-wider px-4 py-2 rounded-xl bg-slate-100/80 dark:bg-white/[0.06] hover:bg-white dark:hover:bg-white/10 text-slate-700 dark:text-white border border-slate-200/80 dark:border-white/10 transition-all flex items-center gap-1.5 self-start sm:self-auto backdrop-blur-md shadow-sm"
        >
          Configurar Canais <ChevronRight className="w-3.5 h-3.5 zf-accent-text" />
        </Link>
      </div>

      {/* Assistente de Primeiros Passos (Onboarding) */}
      <OnboardingChecklist
        hasChannelConfigured={Boolean(whatsapp?.provider)}
        hasContacts={contacts.total > 0}
        hasCampaigns={recentCampaigns.length > 0}
      />

      {/* Grid de 4 Cards de Métricas Principais (Glassmorphic + Cyber Accent) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {/* Total Enviadas */}
        <div className="relative overflow-hidden rounded-3xl p-5 sm:p-6 bg-white/70 dark:bg-black/40 backdrop-blur-2xl border border-slate-200/80 dark:border-white/10 shadow-[0_10px_35px_rgba(168,85,247,0.05)] dark:shadow-[0_0_35px_rgba(168,85,247,0.08)] group hover:border-purple-500/30 transition-all duration-300">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-indigo-500 opacity-60 group-hover:opacity-100 transition-opacity" />
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Enviadas
            </span>
            <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 flex items-center justify-center">
              <Send className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-black text-slate-900 dark:text-white mt-3">
            {messages.sentMessages}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate">Total acumulado</p>
        </div>

        {/* Taxa de Entrega */}
        <div className="relative overflow-hidden rounded-3xl p-5 sm:p-6 bg-white/70 dark:bg-black/40 backdrop-blur-2xl border border-slate-200/80 dark:border-white/10 shadow-[0_10px_35px_rgba(168,85,247,0.05)] dark:shadow-[0_0_35px_rgba(168,85,247,0.08)] group hover:border-emerald-500/30 transition-all duration-300">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 to-teal-400 opacity-60 group-hover:opacity-100 transition-opacity" />
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Entrega
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center justify-center">
              <CheckCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2 mt-3">
            <p className="text-3xl font-black text-slate-900 dark:text-white">{messages.deliveryRate}%</p>
            <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold hidden sm:inline">
              {messages.deliveredMessages} entregues
            </span>
          </div>
          <div className="w-full bg-slate-100 dark:bg-white/[0.06] rounded-full h-1.5 mt-3 overflow-hidden">
            <div
              className="bg-gradient-to-r from-emerald-500 to-teal-400 h-1.5 rounded-full transition-all duration-700 shadow-[0_0_10px_rgba(16,185,129,0.5)]"
              style={{ width: `${messages.deliveryRate}%` }}
            />
          </div>
        </div>

        {/* Taxa de Leitura */}
        <div className="relative overflow-hidden rounded-3xl p-5 sm:p-6 bg-white/70 dark:bg-black/40 backdrop-blur-2xl border border-slate-200/80 dark:border-white/10 shadow-[0_10px_35px_rgba(168,85,247,0.05)] dark:shadow-[0_0_35px_rgba(168,85,247,0.08)] group hover:border-purple-500/30 transition-all duration-300">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-500 to-pink-500 opacity-60 group-hover:opacity-100 transition-opacity" />
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Leitura
            </span>
            <div className="w-9 h-9 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 flex items-center justify-center">
              <Eye className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2 mt-3">
            <p className="text-3xl font-black text-slate-900 dark:text-white">{messages.readRate}%</p>
            <span className="text-[11px] text-purple-600 dark:text-purple-400 font-bold hidden sm:inline">
              {messages.readMessages} lidas
            </span>
          </div>
          <div className="w-full bg-slate-100 dark:bg-white/[0.06] rounded-full h-1.5 mt-3 overflow-hidden">
            <div
              className="bg-gradient-to-r from-purple-500 to-pink-500 h-1.5 rounded-full transition-all duration-700 shadow-[0_0_10px_rgba(168,85,247,0.5)]"
              style={{ width: `${messages.readRate}%` }}
            />
          </div>
        </div>

        {/* Base de Contatos */}
        <div className="relative overflow-hidden rounded-3xl p-5 sm:p-6 bg-white/70 dark:bg-black/40 backdrop-blur-2xl border border-slate-200/80 dark:border-white/10 shadow-[0_10px_35px_rgba(168,85,247,0.05)] dark:shadow-[0_0_35px_rgba(168,85,247,0.08)] group hover:border-amber-500/30 transition-all duration-300">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-500 to-orange-400 opacity-60 group-hover:opacity-100 transition-opacity" />
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Contatos
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2 mt-3">
            <p className="text-3xl font-black text-slate-900 dark:text-white">{contacts.total}</p>
            <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold">
              {contacts.consentRate}% Opt-in
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate">
            {contacts.optOut} opt-outs
          </p>
        </div>
      </div>

      {/* Campanhas Recentes (Painel Glassmorphism) */}
      <div className="relative overflow-hidden rounded-3xl p-6 sm:p-8 bg-white/70 dark:bg-black/40 backdrop-blur-2xl border border-slate-200/80 dark:border-white/10 shadow-[0_10px_40px_rgba(168,85,247,0.06)] dark:shadow-[0_0_40px_rgba(168,85,247,0.12)]">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
              Campanhas Recentes
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Acompanhamento de entregas e engajamento dos últimos disparos.
            </p>
          </div>
          <Link
            href="/campaigns"
            className="text-xs font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400 hover:text-purple-500 flex items-center gap-1 transition-colors"
          >
            <span>Ver todas</span> <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {recentCampaigns.length === 0 ? (
          <div className="text-center py-12 border-2 border-dashed border-slate-200 dark:border-white/10 rounded-2xl">
            <Send className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
            <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
              Nenhuma campanha disparada ainda
            </p>
            <p className="text-xs text-slate-400 mt-0.5">
              Crie sua primeira transmissão multicanal agora mesmo.
            </p>
          </div>
        ) : (
          <>
            {/* Cards Mobile */}
            <div className="block sm:hidden divide-y divide-slate-100 dark:divide-white/5">
              {recentCampaigns.map((c: any) => (
                <div key={c.id} className="py-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-slate-900 dark:text-white truncate max-w-[200px]">
                      {c.name}
                    </span>
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                      {c.status}
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5 text-center bg-white/50 dark:bg-white/[0.03] p-2.5 rounded-xl text-[10px] border border-slate-200/60 dark:border-white/5">
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">Total</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">{c.totalCount}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">Env.</span>
                      <span className="font-bold text-blue-600 dark:text-blue-400">{c.sentCount}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">Ent.</span>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">{c.deliveredCount}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">Lidas</span>
                      <span className="font-bold text-purple-600 dark:text-purple-400">{c.readCount}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Tabela Desktop */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-white/40 dark:bg-white/[0.02] border-b border-slate-200/80 dark:border-white/10 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  <tr>
                    <th className="py-3 px-4">Nome da Campanha</th>
                    <th className="py-3 px-4">Template</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-center">Total</th>
                    <th className="py-3 px-4 text-center">Enviadas</th>
                    <th className="py-3 px-4 text-center">Entregues</th>
                    <th className="py-3 px-4 text-center">Lidas</th>
                    <th className="py-3 px-4 text-center">Falhas</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/5 font-medium text-slate-700 dark:text-slate-300">
                  {recentCampaigns.map((c: any) => (
                    <tr
                      key={c.id}
                      className="hover:bg-purple-500/[0.03] dark:hover:bg-white/[0.03] transition-colors"
                    >
                      <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white">{c.name}</td>
                      <td className="py-3.5 px-4 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        {c.templateName}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-0.5 rounded-full font-bold uppercase text-[9px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                          {c.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center text-slate-800 dark:text-slate-200 font-bold">
                        {c.totalCount}
                      </td>
                      <td className="py-3.5 px-4 text-center text-blue-600 dark:text-blue-400 font-bold">
                        {c.sentCount}
                      </td>
                      <td className="py-3.5 px-4 text-center text-emerald-600 dark:text-emerald-400 font-bold">
                        {c.deliveredCount}
                      </td>
                      <td className="py-3.5 px-4 text-center text-purple-600 dark:text-purple-400 font-bold">
                        {c.readCount}
                      </td>
                      <td className="py-3.5 px-4 text-center text-rose-600 dark:text-rose-400 font-bold">
                        {c.failedCount}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
