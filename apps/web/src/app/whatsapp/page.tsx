'use client';

import React, { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import {
  Smartphone,
  CheckCircle2,
  AlertCircle,
  QrCode,
  Save,
  Server,
  Key,
  Globe,
  Radio,
  RefreshCw,
  Mail,
  Send,
  Sparkles,
  X,
} from 'lucide-react';

export default function WhatsAppPage() {
  const [activeTab, setActiveTab] = useState<'WHATSAPP' | 'EMAIL'>('WHATSAPP');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Estados WhatsApp
  const [connection, setConnection] = useState<any>(null);
  const [provider, setProvider] = useState<'SIMULATED' | 'EVOLUTION_API' | 'CLOUD_API'>('SIMULATED');
  const [displayPhoneNumber, setDisplayPhoneNumber] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [phoneNumberId, setPhoneNumberId] = useState('');
  const [wabaId, setWabaId] = useState('');
  const [accessToken, setAccessToken] = useState('');
  const [evolutionUrl, setEvolutionUrl] = useState('');
  const [evolutionInstance, setEvolutionInstance] = useState('');
  const [evolutionApiKey, setEvolutionApiKey] = useState('');

  // Estados QR Code Modal
  const [qrCodeModal, setQrCodeModal] = useState(false);
  const [loadingQr, setLoadingQr] = useState(false);
  const [qrCodeImage, setQrCodeImage] = useState<string | null>(null);
  const [qrError, setQrError] = useState<string | null>(null);
  const [alreadyConnected, setAlreadyConnected] = useState(false);

  // Estados E-mail (Brevo)
  const [emailConn, setEmailConn] = useState<any>(null);
  const [emailProvider, setEmailProvider] = useState<'SIMULATED' | 'BREVO'>('SIMULATED');
  const [senderEmail, setSenderEmail] = useState('');
  const [senderName, setSenderName] = useState('');
  const [brevoApiKey, setBrevoApiKey] = useState('');

  // Estados Teste de Email
  const [testEmailTo, setTestEmailTo] = useState('');
  const [sendingTest, setSendingTest] = useState(false);

  const fetchChannels = async () => {
    try {
      const [waRes, emailRes] = await Promise.allSettled([
        api.get('/whatsapp/connection'),
        api.get('/email/connection'),
      ]);

      if (waRes.status === 'fulfilled') {
        const d = waRes.value.data;
        setConnection(d);
        setProvider(d.provider || 'SIMULATED');
        setDisplayPhoneNumber(d.displayPhoneNumber || '');
        setDisplayName(d.displayName || '');
        setPhoneNumberId(d.phoneNumberId || '');
        setWabaId(d.wabaId || '');
        if (d.provider === 'EVOLUTION_API') {
          setEvolutionUrl(d.phoneNumberId || '');
          setEvolutionInstance(d.wabaId || '');
        }
      }

      if (emailRes.status === 'fulfilled') {
        const e = emailRes.value.data;
        setEmailConn(e);
        setEmailProvider(e.provider || 'SIMULATED');
        setSenderEmail(e.senderEmail || '');
        setSenderName(e.senderName || '');
      }
    } catch (err) {
      console.error('Erro ao carregar canais', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChannels();
  }, []);

  const handleSaveWhatsApp = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg(null);

    try {
      let payload: any = {
        provider,
        displayPhoneNumber,
        displayName,
      };

      if (provider === 'CLOUD_API') {
        payload.phoneNumberId = phoneNumberId;
        payload.wabaId = wabaId;
        if (accessToken) payload.accessToken = accessToken;
      } else if (provider === 'EVOLUTION_API') {
        payload.phoneNumberId = evolutionUrl;
        payload.wabaId = evolutionInstance;
        if (evolutionApiKey) payload.accessToken = evolutionApiKey;
      }

      const res = await api.put('/whatsapp/connection', payload);
      setConnection(res.data);
      setSuccessMsg('Configurações de WhatsApp salvas e ativadas!');
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err: any) {
      alert('Erro ao salvar conexão: ' + (err.response?.data?.message || err.message));
    } finally {
      setSaving(false);
    }
  };

  const handleSaveEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg(null);

    try {
      const res = await api.put('/email/connection', {
        provider: emailProvider,
        senderEmail,
        senderName,
        apiKey: brevoApiKey || undefined,
      });
      setEmailConn(res.data);
      setSuccessMsg('Canal de E-mail Brevo salvo e ativado!');
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err: any) {
      alert('Erro ao salvar e-mail: ' + (err.response?.data?.message || err.message));
    } finally {
      setSaving(false);
    }
  };

  const handleSendTestEmail = async () => {
    if (!testEmailTo) {
      alert('Digite um e-mail para receber o teste');
      return;
    }
    setSendingTest(true);
    try {
      await api.post('/email/test', { toEmail: testEmailTo });
      alert('E-mail de teste enviado com sucesso!');
    } catch (err: any) {
      alert('Erro ao enviar teste: ' + (err.response?.data?.message || err.message));
    } finally {
      setSendingTest(false);
    }
  };

  const handleFetchQrCode = async () => {
    if (!evolutionUrl || !evolutionInstance || !evolutionApiKey) {
      alert('Preencha a URL da API, o Nome da Instância e a API Key antes de gerar o QR Code.');
      return;
    }

    setLoadingQr(true);
    setQrError(null);
    setQrCodeImage(null);
    setAlreadyConnected(false);
    setQrCodeModal(true);

    try {
      const res = await api.post('/whatsapp/evolution/qrcode', {
        apiUrl: evolutionUrl,
        instanceName: evolutionInstance,
        apiKey: evolutionApiKey,
      });

      if (res.data.alreadyConnected) {
        setAlreadyConnected(true);
      } else if (res.data.qrcode) {
        setQrCodeImage(res.data.qrcode);
      } else {
        setQrError(res.data.error || 'Não foi possível carregar o QR Code.');
      }
    } catch (err: any) {
      setQrError(err.response?.data?.message || err.message);
    } finally {
      setLoadingQr(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 to-emerald-400 flex items-center justify-center text-white shadow-[0_0_25px_rgba(168,85,247,0.4)] animate-pulse">
            <RefreshCw className="w-6 h-6 animate-spin" />
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
            Carregando Canais & Conexões...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8 max-w-5xl">
      {/* Top Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 mb-2">
          <Sparkles className="w-3 h-3" />
          Conectividade Homologada
        </div>
        <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white">
          Canais de Envio & Integrações
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          Gerencie suas conexões de WhatsApp e configure o serviço de E-mail Marketing Brevo.
        </p>
      </div>

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-300 text-xs sm:text-sm font-bold flex items-center gap-3 backdrop-blur-md">
          <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Abas Superiores com Glassmorphic Pills */}
      <div className="flex p-1.5 rounded-2xl bg-white/70 dark:bg-black/40 backdrop-blur-2xl border border-slate-200/80 dark:border-white/10 gap-2 w-fit">
        <button
          onClick={() => setActiveTab('WHATSAPP')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all ${
            activeTab === 'WHATSAPP'
              ? 'bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-600 text-white shadow-[0_0_20px_rgba(168,85,247,0.35)]'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Smartphone className="w-4 h-4" />
          <span>WhatsApp (QR Code & Meta)</span>
        </button>

        <button
          onClick={() => setActiveTab('EMAIL')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all ${
            activeTab === 'EMAIL'
              ? 'bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-600 text-white shadow-[0_0_20px_rgba(168,85,247,0.35)]'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Mail className="w-4 h-4" />
          <span>E-mail Promocional (Brevo)</span>
        </button>
      </div>

      {/* ABA 1: WHATSAPP */}
      {activeTab === 'WHATSAPP' && (
        <div className="space-y-6 sm:space-y-8">
          {/* Grid com os 3 Provedores */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {/* Opção 1: Modo Simulado */}
            <div
              onClick={() => setProvider('SIMULATED')}
              className={`relative overflow-hidden p-5 sm:p-6 rounded-3xl cursor-pointer transition-all duration-300 flex flex-col justify-between backdrop-blur-2xl ${
                provider === 'SIMULATED'
                  ? 'border border-emerald-500/80 bg-emerald-500/10 shadow-[0_0_30px_rgba(16,185,129,0.25)] ring-1 ring-emerald-400/40'
                  : 'border border-slate-200/80 dark:border-white/10 bg-white/70 dark:bg-black/40 hover:border-emerald-500/40'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-bold text-lg shadow-sm">
                    🧪
                  </div>
                  <Radio
                    className={`w-5 h-5 ${
                      provider === 'SIMULATED' ? 'text-emerald-500' : 'text-slate-300 dark:text-slate-600'
                    }`}
                  />
                </div>
                <h3 className="font-extrabold text-slate-900 dark:text-white text-base">Modo Simulado</h3>
                <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-wider block mt-0.5">
                  Testes & Demonstração
                </span>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2.5 leading-relaxed">
                  Ideal para testar sem custo. Simula entregas e leituras automáticas com telemetria em tempo real.
                </p>
              </div>
            </div>

            {/* Opção 2: Evolution API / QR Code */}
            <div
              onClick={() => setProvider('EVOLUTION_API')}
              className={`relative overflow-hidden p-5 sm:p-6 rounded-3xl cursor-pointer transition-all duration-300 flex flex-col justify-between backdrop-blur-2xl ${
                provider === 'EVOLUTION_API'
                  ? 'border border-purple-500/80 bg-purple-500/10 shadow-[0_0_30px_rgba(168,85,247,0.25)] ring-1 ring-purple-400/40'
                  : 'border border-slate-200/80 dark:border-white/10 bg-white/70 dark:bg-black/40 hover:border-purple-500/40'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-2xl bg-purple-500/20 text-purple-600 dark:text-purple-400 border border-purple-500/30 flex items-center justify-center font-bold shadow-sm">
                    <QrCode className="w-5 h-5" />
                  </div>
                  <Radio
                    className={`w-5 h-5 ${
                      provider === 'EVOLUTION_API' ? 'text-purple-500' : 'text-slate-300 dark:text-slate-600'
                    }`}
                  />
                </div>
                <h3 className="font-extrabold text-slate-900 dark:text-white text-base">Gateway QR Code</h3>
                <span className="text-[11px] text-purple-600 dark:text-purple-400 font-bold uppercase tracking-wider block mt-0.5">
                  Evolution API
                </span>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2.5 leading-relaxed">
                  Conecte qualquer celular lendo o QR Code na tela. Sem cobranças por envio da Meta.
                </p>
              </div>
            </div>

            {/* Opção 3: Meta WhatsApp Cloud API */}
            <div
              onClick={() => setProvider('CLOUD_API')}
              className={`relative overflow-hidden p-5 sm:p-6 rounded-3xl cursor-pointer transition-all duration-300 flex flex-col justify-between backdrop-blur-2xl ${
                provider === 'CLOUD_API'
                  ? 'border border-blue-500/80 bg-blue-500/10 shadow-[0_0_30px_rgba(59,130,246,0.25)] ring-1 ring-blue-400/40'
                  : 'border border-slate-200/80 dark:border-white/10 bg-white/70 dark:bg-black/40 hover:border-blue-500/40'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-2xl bg-blue-500/20 text-blue-600 dark:text-blue-400 border border-blue-500/30 flex items-center justify-center font-bold shadow-sm">
                    <Globe className="w-5 h-5" />
                  </div>
                  <Radio
                    className={`w-5 h-5 ${
                      provider === 'CLOUD_API' ? 'text-blue-500' : 'text-slate-300 dark:text-slate-600'
                    }`}
                  />
                </div>
                <h3 className="font-extrabold text-slate-900 dark:text-white text-base">Meta Cloud API</h3>
                <span className="text-[11px] text-blue-600 dark:text-blue-400 font-bold uppercase tracking-wider block mt-0.5">
                  Oficial da Meta
                </span>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2.5 leading-relaxed">
                  API corporativa oficial com alta entregabilidade e suporte a templates homologados no Gerenciador.
                </p>
              </div>
            </div>
          </div>

          {/* Formulário de Configuração WhatsApp (Glass Card) */}
          <form
            onSubmit={handleSaveWhatsApp}
            className="relative overflow-hidden bg-white/70 dark:bg-black/40 backdrop-blur-2xl border border-slate-200/80 dark:border-white/10 rounded-3xl p-6 sm:p-8 shadow-[0_10px_40px_rgba(168,85,247,0.06)] dark:shadow-[0_0_40px_rgba(168,85,247,0.12)] space-y-6"
          >
            <h2 className="text-base font-black text-slate-900 dark:text-white pb-3 border-b border-slate-200/80 dark:border-white/10 flex items-center gap-2">
              <Smartphone className="w-5 h-5 text-purple-500" />
              Dados da Linha de WhatsApp
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Nome de Exibição
                </label>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all backdrop-blur-md shadow-inner"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Número Comercial com DDD
                </label>
                <input
                  type="text"
                  required
                  value={displayPhoneNumber}
                  onChange={(e) => setDisplayPhoneNumber(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 font-mono transition-all backdrop-blur-md shadow-inner"
                />
              </div>
            </div>

            {/* Configurações específicas para Evolution API / Gateway QR Code */}
            {provider === 'EVOLUTION_API' && (
              <div className="p-5 sm:p-6 rounded-2xl bg-purple-500/5 border border-purple-500/20 space-y-4 backdrop-blur-md">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <Server className="w-4 h-4 text-purple-500" />
                      Instância Evolution API
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Gere e escaneie o QR Code na tela para parear seu celular.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleFetchQrCode}
                    className="px-4 py-2.5 bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-600 hover:opacity-95 text-white font-bold text-xs uppercase tracking-wider rounded-2xl shadow-[0_0_20px_rgba(168,85,247,0.35)] flex items-center justify-center gap-2 transition-all w-full sm:w-auto hover:scale-[1.02]"
                  >
                    <QrCode className="w-4 h-4" />
                    <span>Gerar / Escanear QR Code</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1">
                      URL da API
                    </label>
                    <input
                      type="text"
                      required
                      value={evolutionUrl}
                      onChange={(e) => setEvolutionUrl(e.target.value)}
                      placeholder="Ex: https://evolution-api-v2-3-8-d8mu.onrender.com"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-900 dark:text-white text-xs font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1">
                      Nome da Instância
                    </label>
                    <input
                      type="text"
                      required
                      value={evolutionInstance}
                      onChange={(e) => setEvolutionInstance(e.target.value)}
                      placeholder="Ex: zapflow-comercial-01"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-900 dark:text-white text-xs font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1">
                    API Key de Acesso (AUTHENTICATION_API_KEY)
                  </label>
                  <input
                    type="password"
                    value={evolutionApiKey}
                    onChange={(e) => setEvolutionApiKey(e.target.value)}
                    placeholder="Chave configurada na Evolution API"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-900 dark:text-white text-xs font-mono"
                  />
                </div>
              </div>
            )}

            {/* Configurações específicas para Meta Cloud API */}
            {provider === 'CLOUD_API' && (
              <div className="p-5 sm:p-6 rounded-2xl bg-blue-500/5 border border-blue-500/20 space-y-4 backdrop-blur-md">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Key className="w-4 h-4 text-blue-500" />
                  Credenciais da Meta for Developers
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1">
                      Phone Number ID
                    </label>
                    <input
                      type="text"
                      required
                      value={phoneNumberId}
                      onChange={(e) => setPhoneNumberId(e.target.value)}
                      placeholder="Ex: 1064829374928"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-900 dark:text-white text-xs font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1">
                      WABA ID
                    </label>
                    <input
                      type="text"
                      required
                      value={wabaId}
                      onChange={(e) => setWabaId(e.target.value)}
                      placeholder="Ex: 294827104928"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-900 dark:text-white text-xs font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Permanent System User Access Token
                  </label>
                  <input
                    type="password"
                    value={accessToken}
                    onChange={(e) => setAccessToken(e.target.value)}
                    placeholder="EAAB..."
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-900 dark:text-white text-xs font-mono"
                  />
                </div>
              </div>
            )}

            <div className="flex justify-end pt-3">
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-3 bg-gradient-to-r from-purple-600 via-indigo-600 to-emerald-500 hover:opacity-95 text-white font-black text-xs uppercase tracking-wider rounded-2xl shadow-[0_0_25px_rgba(168,85,247,0.35)] flex items-center justify-center gap-2 transition-all w-full sm:w-auto disabled:opacity-50 hover:scale-[1.02]"
              >
                <Save className="w-4 h-4" />
                {saving ? 'Salvando...' : 'Salvar Provedor WhatsApp'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ABA 2: E-MAIL (BREVO) */}
      {activeTab === 'EMAIL' && (
        <div className="space-y-6 sm:space-y-8">
          {/* Seleção do Modo de E-mail */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            <div
              onClick={() => setEmailProvider('SIMULATED')}
              className={`relative overflow-hidden p-5 sm:p-6 rounded-3xl cursor-pointer transition-all duration-300 flex flex-col justify-between backdrop-blur-2xl ${
                emailProvider === 'SIMULATED'
                  ? 'border border-emerald-500/80 bg-emerald-500/10 shadow-[0_0_30px_rgba(16,185,129,0.25)] ring-1 ring-emerald-400/40'
                  : 'border border-slate-200/80 dark:border-white/10 bg-white/70 dark:bg-black/40 hover:border-emerald-500/40'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-bold text-lg shadow-sm">
                    🧪
                  </div>
                  <Radio
                    className={`w-5 h-5 ${
                      emailProvider === 'SIMULATED' ? 'text-emerald-500' : 'text-slate-300 dark:text-slate-600'
                    }`}
                  />
                </div>
                <h3 className="font-extrabold text-slate-900 dark:text-white text-base">Modo Simulado de E-mail</h3>
                <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-wider block mt-0.5">
                  Testes Imediatos
                </span>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2.5 leading-relaxed">
                  Permite criar campanhas de e-mail e simular disparos sem precisar de chave da API do Brevo.
                </p>
              </div>
            </div>

            <div
              onClick={() => setEmailProvider('BREVO')}
              className={`relative overflow-hidden p-5 sm:p-6 rounded-3xl cursor-pointer transition-all duration-300 flex flex-col justify-between backdrop-blur-2xl ${
                emailProvider === 'BREVO'
                  ? 'border border-purple-500/80 bg-purple-500/10 shadow-[0_0_30px_rgba(168,85,247,0.25)] ring-1 ring-purple-400/40'
                  : 'border border-slate-200/80 dark:border-white/10 bg-white/70 dark:bg-black/40 hover:border-purple-500/40'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-2xl bg-purple-500/20 text-purple-600 dark:text-purple-400 border border-purple-500/30 flex items-center justify-center font-bold shadow-sm">
                    <Mail className="w-5 h-5" />
                  </div>
                  <Radio
                    className={`w-5 h-5 ${
                      emailProvider === 'BREVO' ? 'text-purple-500' : 'text-slate-300 dark:text-slate-600'
                    }`}
                  />
                </div>
                <h3 className="font-extrabold text-slate-900 dark:text-white text-base">Brevo (Sendinblue) Oficial</h3>
                <span className="text-[11px] text-purple-600 dark:text-purple-400 font-bold uppercase tracking-wider block mt-0.5">
                  300 envios/dia Grátis (~9.000/mês)
                </span>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2.5 leading-relaxed">
                  Dispare e-mails promocionais reais com alta entregabilidade usando sua conta gratuita do Brevo.
                </p>
              </div>
            </div>
          </div>

          {/* Formulário de Configuração do Brevo */}
          <form
            onSubmit={handleSaveEmail}
            className="relative overflow-hidden bg-white/70 dark:bg-black/40 backdrop-blur-2xl border border-slate-200/80 dark:border-white/10 rounded-3xl p-6 sm:p-8 shadow-[0_10px_40px_rgba(168,85,247,0.06)] dark:shadow-[0_0_40px_rgba(168,85,247,0.12)] space-y-6"
          >
            <h2 className="text-base font-black text-slate-900 dark:text-white pb-3 border-b border-slate-200/80 dark:border-white/10 flex items-center gap-2">
              <Mail className="w-5 h-5 text-purple-500" />
              Configurações de Remetente de E-mail
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Nome do Remetente (Quem envia)
                </label>
                <input
                  type="text"
                  required
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Ex: Minha Loja Oficial"
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all backdrop-blur-md shadow-inner"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  E-mail do Remetente (Cadastrado no Brevo)
                </label>
                <input
                  type="email"
                  required
                  value={senderEmail}
                  onChange={(e) => setSenderEmail(e.target.value)}
                  placeholder="Ex: contato@minhaempresa.com"
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all backdrop-blur-md shadow-inner"
                />
              </div>
            </div>

            {emailProvider === 'BREVO' && (
              <div className="p-5 sm:p-6 rounded-2xl bg-purple-500/5 border border-purple-500/20 space-y-3 backdrop-blur-md">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Key className="w-4 h-4 text-purple-500" />
                  Chave de API do Brevo (v3)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Obtenha em: <em>app.brevo.com ➔ Configurações ➔ Chaves de API (SMTP & API)</em>.
                </p>

                <input
                  type="password"
                  value={brevoApiKey}
                  onChange={(e) => setBrevoApiKey(e.target.value)}
                  placeholder="xkeysib-..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-900 dark:text-white text-xs font-mono"
                />
              </div>
            )}

            <div className="flex justify-end pt-3">
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-3 bg-gradient-to-r from-purple-600 via-indigo-600 to-emerald-500 hover:opacity-95 text-white font-black text-xs uppercase tracking-wider rounded-2xl shadow-[0_0_25px_rgba(168,85,247,0.35)] flex items-center justify-center gap-2 transition-all w-full sm:w-auto disabled:opacity-50 hover:scale-[1.02]"
              >
                <Save className="w-4 h-4" />
                {saving ? 'Salvando...' : 'Salvar Canal de E-mail'}
              </button>
            </div>
          </form>

          {/* Teste de Disparo de E-mail */}
          <div className="relative overflow-hidden bg-white/70 dark:bg-black/40 backdrop-blur-2xl border border-slate-200/80 dark:border-white/10 rounded-3xl p-6 sm:p-8 shadow-[0_10px_40px_rgba(168,85,247,0.06)] dark:shadow-[0_0_40px_rgba(168,85,247,0.12)] space-y-4">
            <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Send className="w-5 h-5 text-purple-500" />
              Enviar E-mail de Teste
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Valide se o canal de e-mail está funcionando disparando uma mensagem de validação agora.
            </p>

            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                value={testEmailTo}
                onChange={(e) => setTestEmailTo(e.target.value)}
                placeholder="Digite seu e-mail para receber o teste..."
                className="flex-1 px-4 py-3 rounded-2xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all backdrop-blur-md shadow-inner"
              />
              <button
                type="button"
                onClick={handleSendTestEmail}
                disabled={sendingTest}
                className="px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:opacity-95 text-white font-black text-xs uppercase tracking-wider rounded-2xl shadow-[0_0_20px_rgba(168,85,247,0.3)] flex items-center justify-center gap-2 transition-all disabled:opacity-50 hover:scale-[1.02]"
              >
                <Mail className="w-4 h-4" />
                {sendingTest ? 'Enviando...' : 'Disparar Teste'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal QR Code */}
      {qrCodeModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white/95 dark:bg-black/85 backdrop-blur-2xl rounded-3xl max-w-sm w-full p-6 sm:p-8 shadow-[0_0_60px_rgba(168,85,247,0.25)] border border-slate-200 dark:border-white/15 text-center">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200/80 dark:border-white/10">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <QrCode className="w-4 h-4 text-purple-500" />
                Conectar WhatsApp
              </h3>
              <button
                onClick={() => setQrCodeModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-6 flex flex-col items-center justify-center min-h-[260px]">
              {loadingQr ? (
                <div className="flex flex-col items-center gap-3">
                  <RefreshCw className="w-8 h-8 text-purple-500 animate-spin" />
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
                    Gerando QR Code...
                  </p>
                </div>
              ) : alreadyConnected ? (
                <div className="flex flex-col items-center gap-2 text-emerald-500">
                  <CheckCircle2 className="w-12 h-12" />
                  <p className="font-bold text-sm text-slate-900 dark:text-white">Instância já Conectada!</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    O WhatsApp já está autenticado e pronto para disparos.
                  </p>
                </div>
              ) : qrCodeImage ? (
                <div className="space-y-4">
                  <div className="p-3 bg-white border border-purple-200 rounded-2xl shadow-md inline-block">
                    <img
                      src={qrCodeImage}
                      alt="WhatsApp QR Code"
                      className="w-52 h-52 sm:w-56 sm:h-56 object-contain rounded-lg"
                    />
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
                    <p className="font-bold text-slate-900 dark:text-white">Como escanear:</p>
                    <p>1. Abra o WhatsApp no seu celular</p>
                    <p>2. Toque em <strong>Aparelhos Conectados</strong></p>
                    <p>3. Aponte a câmera para a tela</p>
                  </div>
                </div>
              ) : qrError ? (
                <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-300 text-xs text-left">
                  <p className="font-bold mb-1 flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4" /> Erro ao carregar QR Code:
                  </p>
                  <p>{qrError}</p>
                </div>
              ) : null}
            </div>

            <button
              onClick={() => setQrCodeModal(false)}
              className="w-full py-3 rounded-2xl bg-white/70 dark:bg-white/[0.04] hover:bg-white dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 text-xs font-bold uppercase tracking-wider border border-slate-200/80 dark:border-white/10 transition-colors"
            >
              Fechar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}