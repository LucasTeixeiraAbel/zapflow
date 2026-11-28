'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import {
  Send,
  CheckCircle,
  Eye,
  Users,
  Smartphone,
  TrendingUp,
  PlusCircle,
  AlertTriangle,
  RefreshCw,
  ShieldCheck,
  ChevronRight,
  Mail,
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
      <div className="flex items-center justify-center min-h-[350px]">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="w-8 h-8 text-emerald-500 animate-spin" />
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium">Carregando métricas da empresa...</p>
        </div>
      </div>
    );
  }

  const { contacts, messages, recentCampaigns, whatsapp } = data || {
    contacts: { total: 0, optIn: 0, optOut: 0, consentRate: 100 },
    messages: { totalMessages: 0, sentMessages: 0, deliveredMessages: 0, readMessages: 0, failedMessages: 0, deliveryRate: 0, readRate: 0 },
    recentCampaigns: [],
    whatsapp: { provider: 'SIMULATED', status: 'CONNECTED', qualityRating: 'GREEN', phone: '+55 11 98888-7777' },
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Cabeçalho da Página com Boas-Vindas e Ações */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Painel Geral de Campanhas
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Entregabilidade, leituras e status dos canais em tempo real.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => {
              setRefreshing(true);
              fetchDashboard();
            }}
            disabled={refreshing}
            className="p-2 sm:p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs sm:text-sm font-medium transition-all shadow-sm flex items-center gap-1.5"
            title="Atualizar dados"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin text-emerald-500' : ''}`} />
            <span>Atualizar</span>
          </button>

          <Link
            href="/campaigns"
            className="px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs sm:text-sm font-bold shadow-md shadow-emerald-500/20 flex items-center gap-2 transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Nova Campanha</span>
          </Link>
        </div>
      </div>

      {/* Banner de Status da Conexão WhatsApp */}
      <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl border border-emerald-500/30">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 flex-shrink-0">
            <Smartphone className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-xs sm:text-sm">Canal: {whatsapp.phone}</span>
              <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                {whatsapp.provider === 'SIMULATED'
                  ? 'Simulador Ativo'
                  : whatsapp.provider === 'EVOLUTION_API'
                  ? 'Gateway QR Code'
                  : 'Meta Cloud API'}
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-slate-300 mt-0.5">
              Qualidade da Linha:{' '}
              <span className="text-emerald-400 font-bold uppercase">
                {whatsapp.qualityRating} (Excelente - Risco Baixo)
              </span>
            </p>
          </div>
        </div>

        <Link
          href="/whatsapp"
          className="text-xs font-semibold px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/10 transition-colors w-fit flex items-center gap-1.5 self-start sm:self-auto"
        >
          Configurar Canais <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Grid de 4 Cards de Métricas Principais (Dark Glow Glassmorphism) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
        {/* Total Enviadas */}
        <div className="p-4 sm:p-6 rounded-2xl bg-white dark:bg-slate-900/80 backdrop-blur-md border border-slate-200 dark:border-white/10 shadow-sm dark:shadow-xl">
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider">
              Enviadas
            </span>
            <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border border-blue-200/50 dark:border-blue-500/30 flex items-center justify-center">
              <Send className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-2 sm:mt-3">
            {messages.sentMessages}
          </p>
          <p className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5 sm:mt-1 truncate">Total acumulado</p>
        </div>

        {/* Taxa de Entrega */}
        <div className="p-4 sm:p-6 rounded-2xl bg-white dark:bg-slate-900/80 backdrop-blur-md border border-slate-200 dark:border-white/10 shadow-sm dark:shadow-xl">
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider">
              Entrega
            </span>
            <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border border-emerald-200/50 dark:border-emerald-500/30 flex items-center justify-center">
              <CheckCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5 mt-2 sm:mt-3">
            <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">{messages.deliveryRate}%</p>
            <span className="text-[10px] sm:text-xs text-emerald-600 dark:text-emerald-400 font-bold hidden sm:inline">
              {messages.deliveredMessages} entregues
            </span>
          </div>
          <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 mt-2 sm:mt-3 overflow-hidden">
            <div
              className="bg-emerald-500 h-1.5 rounded-full transition-all duration-500 shadow-sm shadow-emerald-500"
              style={{ width: `${messages.deliveryRate}%` }}
            ></div>
          </div>
        </div>

        {/* Taxa de Leitura */}
        <div className="p-4 sm:p-6 rounded-2xl bg-white dark:bg-slate-900/80 backdrop-blur-md border border-slate-200 dark:border-white/10 shadow-sm dark:shadow-xl">
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider">
              Leitura
            </span>
            <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-xl bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 border border-purple-200/50 dark:border-purple-500/30 flex items-center justify-center">
              <Eye className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5 mt-2 sm:mt-3">
            <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">{messages.readRate}%</p>
            <span className="text-[10px] sm:text-xs text-purple-600 dark:text-purple-400 font-bold hidden sm:inline">
              {messages.readMessages} lidas
            </span>
          </div>
          <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 mt-2 sm:mt-3 overflow-hidden">
            <div
              className="bg-purple-500 h-1.5 rounded-full transition-all duration-500 shadow-sm shadow-purple-500"
              style={{ width: `${messages.readRate}%` }}
            ></div>
          </div>
        </div>

        {/* Base de Contatos */}
        <div className="p-4 sm:p-6 rounded-2xl bg-white dark:bg-slate-900/80 backdrop-blur-md border border-slate-200 dark:border-white/10 shadow-sm dark:shadow-xl">
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider">
              Contatos
            </span>
            <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 border border-amber-200/50 dark:border-amber-500/30 flex items-center justify-center">
              <Users className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5 mt-2 sm:mt-3">
            <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">{contacts.total}</p>
            <span className="text-[10px] sm:text-xs text-emerald-600 dark:text-emerald-400 font-bold">{contacts.consentRate}% Opt-in</span>
          </div>
          <p className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5 sm:mt-1 truncate">
            {contacts.optOut} opt-outs
          </p>
        </div>
      </div>

      {/* Campanhas Recentes (Dark Glow Glassmorphism) */}
      <div className="bg-white dark:bg-slate-900/80 backdrop-blur-md border border-slate-200 dark:border-white/10 rounded-2xl p-4 sm:p-6 shadow-sm dark:shadow-2xl">
        <div className="flex items-center justify-between mb-4 sm:mb-5">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">Campanhas Recentes</h2>
            <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
              Acompanhamento de entregas dos últimos envios.
            </p>
          </div>
          <Link
            href="/campaigns"
            className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 flex items-center gap-1"
          >
            <span>Ver todas</span> <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {recentCampaigns.length === 0 ? (
          <div className="text-center py-10 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
            <Send className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
            <p className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300">Nenhuma campanha disparada ainda</p>
            <p className="text-[11px] text-slate-400 mt-0.5">Crie sua primeira transmissão multicanal agora mesmo.</p>
          </div>
        ) : (
          <>
            {/* Cards Mobile */}
            <div className="block sm:hidden divide-y divide-slate-100 dark:divide-slate-800">
              {recentCampaigns.map((c: any) => (
                <div key={c.id} className="py-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-slate-900 dark:text-white truncate max-w-[200px]">{c.name}</span>
                    <span className="text-[9px] font-bold px-2 py-0.5 rounded-full uppercase bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                      {c.status}
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-1 text-center bg-slate-50 dark:bg-slate-800/60 p-2 rounded-xl text-[10px]">
                    <div>
                      <span className="text-slate-400 block text-[9px]">Total</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">{c.totalCount}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px]">Env.</span>
                      <span className="font-bold text-blue-600 dark:text-blue-400">{c.sentCount}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px]">Ent.</span>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">{c.deliveredCount}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px]">Lidas</span>
                      <span className="font-bold text-purple-600 dark:text-purple-400">{c.readCount}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Tabela Desktop */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/80 dark:bg-slate-800/60 border-b border-slate-100 dark:border-slate-800 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  <tr>
                    <th className="py-2.5 px-4">Nome da Campanha</th>
                    <th className="py-2.5 px-4">Template</th>
                    <th className="py-2.5 px-4">Status</th>
                    <th className="py-2.5 px-4 text-center">Total</th>
                    <th className="py-2.5 px-4 text-center">Enviadas</th>
                    <th className="py-2.5 px-4 text-center">Entregues</th>
                    <th className="py-2.5 px-4 text-center">Lidas</th>
                    <th className="py-2.5 px-4 text-center">Falhas</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium text-slate-700 dark:text-slate-300">
                  {recentCampaigns.map((c: any) => (
                    <tr key={c.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">{c.name}</td>
                      <td className="py-3 px-4 font-mono text-[11px] text-slate-500 dark:text-slate-400">{c.templateName}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded-full font-bold uppercase text-[9px] bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                          {c.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center text-slate-800 dark:text-slate-200 font-bold">{c.totalCount}</td>
                      <td className="py-3 px-4 text-center text-blue-600 dark:text-blue-400 font-bold">{c.sentCount}</td>
                      <td className="py-3 px-4 text-center text-emerald-600 dark:text-emerald-400 font-bold">{c.deliveredCount}</td>
                      <td className="py-3 px-4 text-center text-purple-600 dark:text-purple-400 font-bold">{c.readCount}</td>
                      <td className="py-3 px-4 text-center text-rose-600 dark:text-rose-400 font-bold">{c.failedCount}</td>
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
