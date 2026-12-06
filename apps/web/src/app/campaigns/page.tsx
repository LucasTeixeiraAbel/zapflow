'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/api';
import {
  Send,
  PlusCircle,
  CheckCircle2,
  Eye,
  AlertCircle,
  Clock,
  ShieldCheck,
  Smartphone,
  Mail,
  ChevronRight,
  Filter,
  RefreshCw,
  X,
  Users,
} from 'lucide-react';

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [templates, setTemplates] = useState<any[]>([]);
  const [contacts, setContacts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState<any>(null);

  // Form states
  const [name, setName] = useState('');
  const [channel, setChannel] = useState<'WHATSAPP' | 'WHATSAPP_ASSISTED' | 'EMAIL'>('WHATSAPP');
  const [emailSubject, setEmailSubject] = useState('');
  const [messageBody, setMessageBody] = useState(
    'Olá {{nome}}! Tudo bem? Passando para avisar uma novidade especial aqui do nosso negócio.',
  );
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [creating, setCreating] = useState(false);
  const [markingId, setMarkingId] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      const [campRes, templRes, contRes] = await Promise.all([
        api.get('/campaigns'),
        api.get('/whatsapp/templates'),
        api.get('/contacts'),
      ]);
      setCampaigns(campRes.data);
      setTemplates(templRes.data);
      setContacts(contRes.data);
      if (templRes.data.length > 0 && !selectedTemplate) {
        setSelectedTemplate(templRes.data[0].id);
      }
    } catch (err) {
      console.error('Erro ao carregar campanhas', err);
    } finally {
      setLoading(false);
    }
  }, [selectedTemplate]);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 4000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);

    try {
      await api.post('/campaigns', {
        name,
        channel,
        emailSubject: channel === 'EMAIL' ? (emailSubject || 'Novidades ZapFlow') : undefined,
        messageBody: channel === 'WHATSAPP_ASSISTED' ? messageBody : undefined,
        templateName:
          channel === 'EMAIL'
            ? 'email_promocional'
            : channel === 'WHATSAPP_ASSISTED'
            ? 'whatsapp_assistido'
            : selectedTemplate,
      });

      setShowCreateModal(false);
      setName('');
      setEmailSubject('');
      fetchData();
    } catch (err: any) {
      alert('Erro ao disparar campanha: ' + (err.response?.data?.message || err.message));
    } finally {
      setCreating(false);
    }
  };

  const handleOpenDetails = async (id: string) => {
    try {
      const res = await api.get(`/campaigns/${id}`);
      setSelectedCampaign(res.data);
    } catch (err: any) {
      alert('Erro ao buscar detalhes da campanha: ' + err.message);
    }
  };

  const handleMarkAssistedSent = async (campaignId: string, recipientId: string) => {
    setMarkingId(recipientId);
    try {
      await api.post(`/campaigns/${campaignId}/recipients/${recipientId}/mark-sent`);
      const res = await api.get(`/campaigns/${campaignId}`);
      setSelectedCampaign(res.data);
      fetchData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Erro ao marcar como enviado.');
    } finally {
      setMarkingId(null);
    }
  };

  const buildWaMeUrl = (phone: string, contactName: string, bodyTemplate?: string) => {
    const digits = String(phone || '').replace(/\D/g, '');
    const normalized = digits.startsWith('55') ? digits : `55${digits}`;
    const rawText =
      bodyTemplate ||
      'Olá {{nome}}! Tudo bem? Passando para falar com você.';
    const text = rawText.replace(/\{\{\s*nome\s*\}\}/gi, contactName || 'Cliente');
    return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
  };

  const activeTemplate = templates.find((t) => t.id === selectedTemplate);
  
  // Destinatários elegíveis conforme canal
  const eligibleContacts = contacts.filter((c) => {
    if (channel === 'EMAIL') {
      return Boolean(c.email) && c.consentStatus !== 'OPT_OUT';
    }
    return c.consentStatus === 'OPT_IN';
  });

  const optOutCount = contacts.filter((c) => c.consentStatus === 'OPT_OUT').length;

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Campanhas & Disparos
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Organize campanhas e revise o público antes de iniciar.
          </p>
          <p className="mt-2 text-xs text-amber-700 dark:text-amber-300" role="status">
            O modo simulado não envia mensagens reais. Confirme canal, consentimento e destinatários antes de qualquer envio.
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="zf-accent-bg px-4 py-2.5 rounded-2xl hover:opacity-95 text-white text-xs font-black uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 transition-all w-full sm:w-auto hover:scale-[1.02]"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Criar Nova Campanha</span>
        </button>
      </div>

      {/* Lista de Campanhas (Dark Glow Glassmorphism) */}
      <div className="bg-white/70 dark:bg-black/40 backdrop-blur-2xl border border-slate-200/80 dark:border-white/10 rounded-3xl shadow-[0_10px_40px_rgba(168,85,247,0.06)] dark:shadow-[0_0_40px_rgba(168,85,247,0.12)] overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-400 font-medium">Carregando histórico...</div>
        ) : campaigns.length === 0 ? (
          <div className="p-12 text-center">
            <Send className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
            <p className="text-sm font-bold text-slate-700 dark:text-slate-200">Nenhuma campanha criada</p>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              Clique em &ldquo;Criar Nova Campanha&rdquo; para disparar sua primeira campanha.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {campaigns.map((c) => {
              const isProcessing = c.status === 'PROCESSING';
              const isCompleted = c.status === 'COMPLETED';
              const deliveryPercent =
                c.sentCount > 0 ? Math.round((c.deliveredCount / c.sentCount) * 100) : 0;
              const readPercent =
                c.deliveredCount > 0 ? Math.round((c.readCount / c.deliveredCount) * 100) : 0;

              return (
                <div
                  key={c.id}
                  className="p-4 sm:p-6 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-6"
                >
                  <div className="space-y-1 max-w-md">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">{c.name}</h3>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase flex items-center gap-1 ${
                          c.channel === 'EMAIL'
                            ? 'bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800'
                            : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                        }`}
                      >
                        {c.channel === 'EMAIL' ? (
                          <>
                            <Mail className="w-3 h-3" />
                            <span>E-mail</span>
                          </>
                        ) : c.channel === 'WHATSAPP_ASSISTED' ? (
                          <>
                            <Smartphone className="w-3 h-3" />
                            <span>WhatsApp Assistido</span>
                          </>
                        ) : (
                          <>
                            <Smartphone className="w-3 h-3" />
                            <span>WhatsApp</span>
                          </>
                        )}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                          isCompleted
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                            : isProcessing
                            ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 animate-pulse'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {c.status}
                      </span>
                    </div>
                    <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
                      {c.channel === 'EMAIL' ? (
                        <>Assunto: <span className="font-medium text-slate-700 dark:text-slate-200">{c.emailSubject || 'Oferta ZapFlow'}</span></>
                      ) : (
                        <>Template: <code className="font-mono text-slate-700 dark:text-slate-300">{c.templateName}</code></>
                      )}
                    </p>
                  </div>

                  {/* Métricas da Campanha em Grid Responsivo */}
                  <div className="grid grid-cols-4 gap-2 sm:gap-6 text-center bg-slate-50 dark:bg-slate-800/60 lg:bg-transparent lg:dark:bg-transparent p-3 lg:p-0 rounded-xl">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Destinatários
                      </span>
                      <span className="text-sm sm:text-lg font-bold text-slate-800 dark:text-slate-100">{c.totalCount}</span>
                    </div>

                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Enviadas
                      </span>
                      <span className="text-sm sm:text-lg font-bold text-blue-600 dark:text-blue-400">{c.sentCount}</span>
                    </div>

                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Entregues
                      </span>
                      <span className="text-sm sm:text-lg font-bold text-emerald-600 dark:text-emerald-400">
                        {c.deliveredCount}
                        <span className="text-[10px] font-normal text-slate-400 hidden sm:inline">
                          {' '}({deliveryPercent}%)
                        </span>
                      </span>
                    </div>

                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Lidas
                      </span>
                      <span className="text-sm sm:text-lg font-bold text-purple-600 dark:text-purple-400">
                        {c.readCount}
                        <span className="text-[10px] font-normal text-slate-400 hidden sm:inline">
                          {' '}({readPercent}%)
                        </span>
                      </span>
                    </div>
                  </div>

                  {/* Ação */}
                  <div>
                    <button
                      onClick={() => handleOpenDetails(c.id)}
                      className="px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider bg-white/70 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:border-purple-500 hover:text-purple-600 dark:hover:text-purple-400 transition-all backdrop-blur-md flex items-center gap-1.5 w-full lg:w-auto justify-center"
                    >
                      <span>Ver Destinatários</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal de Criação de Campanha (Dark Glow Glassmorphism) */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white/95 dark:bg-black/85 backdrop-blur-2xl rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-[0_0_60px_rgba(168,85,247,0.25)] border border-slate-200 dark:border-white/15 my-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Send className="w-5 h-5 text-emerald-500" />
                Nova Campanha Multicanal
              </h2>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCampaign} className="space-y-4 sm:space-y-5 mt-4">
              {/* Seletor de Canal */}
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-2">
                  Canal de Transmissão
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setChannel('WHATSAPP')}
                    className={`p-3 rounded-xl border flex items-center gap-2.5 transition-all text-left ${
                      channel === 'WHATSAPP'
                        ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 ring-2 ring-emerald-500/20'
                        : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div className={`p-2 rounded-lg ${channel === 'WHATSAPP' ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}>
                      <Smartphone className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold">WhatsApp API</p>
                      <p className="text-[10px] text-slate-400">Automático / Simulado</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setChannel('WHATSAPP_ASSISTED')}
                    className={`p-3 rounded-xl border flex items-center gap-2.5 transition-all text-left ${
                      channel === 'WHATSAPP_ASSISTED'
                        ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 ring-2 ring-emerald-500/20'
                        : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div className={`p-2 rounded-lg ${channel === 'WHATSAPP_ASSISTED' ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}>
                      <Send className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold">WhatsApp assistido</p>
                      <p className="text-[10px] text-slate-400">1 clique via wa.me</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setChannel('EMAIL')}
                    className={`p-3 rounded-xl border flex items-center gap-2.5 transition-all text-left ${
                      channel === 'EMAIL'
                        ? 'border-purple-500 bg-purple-50/50 dark:bg-purple-950/40 text-purple-900 dark:text-purple-200 ring-2 ring-purple-500/20'
                        : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div className={`p-2 rounded-lg ${channel === 'EMAIL' ? 'bg-purple-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}>
                      <Mail className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold">E-mail</p>
                      <p className="text-[10px] text-slate-400">Brevo / Simulado</p>
                    </div>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Nome da Campanha
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Oferta Especial de Sexta"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {channel === 'EMAIL' ? (
                <>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1">
                      Assunto do E-mail (Subject)
                    </label>
                    <input
                      type="text"
                      required
                      value={emailSubject}
                      onChange={(e) => setEmailSubject(e.target.value)}
                      placeholder="Ex: 🔥 Chegou sua condição exclusiva no ZapFlow!"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>

                  {/* Prévia do Email */}
                  <div>
                    <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                      Prévia do E-mail Promocional (com Opt-Out LGPD)
                    </span>
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 space-y-2">
                      <div className="border-b border-slate-200 dark:border-slate-700 pb-2">
                        <span className="font-semibold text-slate-900 dark:text-white">De:</span> ZapFlow &lt;contato@zapflow.io&gt;<br />
                        <span className="font-semibold text-slate-900 dark:text-white">Assunto:</span> {emailSubject || '🔥 Novidades e Ofertas Exclusivas'}
                      </div>
                      <p>Olá, <strong>[Nome do Cliente]</strong>!</p>
                      <p>Temos uma oportunidade especial preparada para você hoje. Aproveite condições exclusivas de lançamento.</p>
                      <div className="pt-3 border-t border-slate-200 dark:border-slate-700 text-[10px] text-slate-400">
                        🛡️ Você recebeu esta comunicação porque autorizou o recebimento de e-mails. Para cancelar sua inscrição, responda SAIR ou gerencie seu consentimento.
                      </div>
                    </div>
                  </div>
                </>
              ) : channel === 'WHATSAPP_ASSISTED' ? (
                <div className="space-y-3">
                  <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-700 dark:text-emerald-300">
                    <strong>Envio manual pelo seu WhatsApp:</strong> abrimos uma conversa com o texto preenchido; você revisa e envia. Use apenas contatos com autorização e siga as regras do WhatsApp. O envio assistido não automatiza nem garante a entrega.
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                      Modelos prontos por segmento
                    </label>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setMessageBody(
                            'Olá {{nome}}! Faz um tempinho que você não passa aqui na barbearia. Quer agendar um horário essa semana?',
                          )
                        }
                        className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-white/10 text-[11px] font-semibold hover:border-emerald-500"
                      >
                        Barbearia / Salão
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setMessageBody(
                            'Olá {{nome}}! Passando para saber se ficou alguma dúvida sobre o orçamento que enviamos.',
                          )
                        }
                        className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-white/10 text-[11px] font-semibold hover:border-emerald-500"
                      >
                        Orçamento
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setMessageBody(
                            'Olá {{nome}}! Chegou novidade na loja esta semana. Se quiser ver as opções, me responda por aqui!',
                          )
                        }
                        className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-white/10 text-[11px] font-semibold hover:border-emerald-500"
                      >
                        Loja / Promoção
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1">
                      Mensagem (use {'{{nome}}'} para personalizar)
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={messageBody}
                      onChange={(e) => setMessageBody(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1">
                      Modelo de Mensagem / Template
                    </label>
                    <select
                      value={selectedTemplate}
                      onChange={(e) => setSelectedTemplate(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white dark:bg-slate-800"
                    >
                      {templates.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name} ({t.category})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Prévia do Balão de WhatsApp */}
                  {activeTemplate && (
                    <div>
                      <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                        Prévia da Mensagem no Celular
                      </span>
                      <div className="p-3.5 sm:p-4 rounded-2xl bg-[#efeae2] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 max-w-sm mx-auto shadow-inner">
                        <div className="bg-white dark:bg-slate-800 p-3 rounded-2xl rounded-tl-sm shadow-sm text-xs text-slate-800 dark:text-slate-100 leading-relaxed font-sans">
                          <p>{activeTemplate.body.replace('{{1}}', 'Cliente').replace('{{2}}', 'desconto exclusivo')}</p>
                          <span className="block text-[10px] text-slate-400 text-right mt-1.5">
                            12:30 ✓✓
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* Proteção LGPD e Audiência */}
              <div className="p-3.5 sm:p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-200">
                  <span className="flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-emerald-500" />
                    Destinatários Elegíveis:
                  </span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-extrabold text-sm">
                    {eligibleContacts.length} contatos
                  </span>
                </div>
                {optOutCount > 0 && (
                  <p className="text-[11px] text-amber-700 dark:text-amber-400 flex items-start gap-1.5 leading-tight">
                    <ShieldCheck className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                    <span>
                      {optOutCount} contato(s) com Opt-Out foram excluídos para proteger seu número.
                    </span>
                  </p>
                )}
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={creating || eligibleContacts.length === 0}
                  className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-purple-600 via-indigo-600 to-emerald-500 hover:opacity-95 text-white text-xs font-black uppercase tracking-wider shadow-[0_0_25px_rgba(168,85,247,0.35)] transition-all disabled:opacity-50 flex items-center gap-2 hover:scale-[1.02]"
                >
                  <Send className="w-4 h-4" />
                  {creating ? 'Disparando...' : 'Iniciar Disparo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Detalhes dos Destinatários */}
      {selectedCampaign && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white/95 dark:bg-black/85 backdrop-blur-2xl rounded-3xl max-w-2xl w-full p-5 sm:p-7 shadow-[0_0_60px_rgba(168,85,247,0.25)] border border-slate-200 dark:border-white/15 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">{selectedCampaign.name}</h2>
                <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
                  Total de destinatários: {selectedCampaign.recipients?.length || 0}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const res = await api.get(`/campaigns/${selectedCampaign.id}/export`, {
                        responseType: 'blob',
                      });
                      const url = URL.createObjectURL(res.data);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `campanha-${selectedCampaign.id}.csv`;
                      a.click();
                      URL.revokeObjectURL(url);
                    } catch {
                      alert('Erro ao exportar relatório CSV.');
                    }
                  }}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5"
                >
                  Exportar CSV
                </button>
                <button
                  onClick={() => setSelectedCampaign(null)}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="overflow-y-auto flex-1 mt-3">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/80 text-[10px] font-bold text-slate-400 uppercase tracking-wider sticky top-0">
                  <tr>
                    <th className="py-2 px-3">Destinatário</th>
                    <th className="py-2 px-3">Status</th>
                    {selectedCampaign.channel === 'WHATSAPP_ASSISTED' && (
                      <th className="py-2 px-3 text-right">Envio Manual</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium text-slate-700 dark:text-slate-300">
                  {selectedCampaign.recipients?.map((r: any) => (
                    <tr key={r.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                      <td className="py-2.5 px-3">
                        <p className="font-bold text-slate-900 dark:text-white">{r.contactName}</p>
                        <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">{r.phone}</p>
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`px-2 py-0.5 rounded-full font-bold uppercase text-[9px] ${
                            r.status === 'READ'
                              ? 'bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800'
                              : r.status === 'DELIVERED'
                              ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                              : r.status === 'SENT'
                              ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                              : r.status === 'FAILED'
                              ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {r.status}
                        </span>
                      </td>
                      {selectedCampaign.channel === 'WHATSAPP_ASSISTED' && (
                        <td className="py-2.5 px-3 text-right">
                          {r.status === 'PENDING' ? (
                            <div className="inline-flex items-center gap-2 justify-end">
                              <a
                                href={buildWaMeUrl(r.phone, r.contactName, selectedCampaign.messageBody)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-2.5 py-1.5 rounded-lg bg-[#25D366] hover:bg-[#20bd5a] text-[#04130A] font-bold text-[11px]"
                              >
                                Abrir WhatsApp
                              </a>
                              <button
                                type="button"
                                disabled={markingId === r.id}
                                onClick={() => handleMarkAssistedSent(selectedCampaign.id, r.id)}
                                className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-white/15 text-[11px] font-semibold hover:bg-slate-100 dark:hover:bg-white/10 disabled:opacity-50"
                              >
                                {markingId === r.id ? 'Salvando...' : 'Marcar enviado'}
                              </button>
                            </div>
                          ) : (
                            <span className="text-[11px] text-emerald-500 font-semibold">Concluído</span>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end">
              <button
                onClick={() => setSelectedCampaign(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
