'use client';

import React, { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import {
  Smartphone,
  CheckCircle2,
  Save,
  Server,
  Globe,
  Radio,
  Mail,
  Send,
  ShieldCheck,
} from 'lucide-react';

export default function WhatsAppPage() {
  const [activeTab, setActiveTab] = useState<'WHATSAPP' | 'EMAIL'>('WHATSAPP');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Estados WhatsApp
  const [connection, setConnection] = useState<any>(null);
  const [provider, setProvider] = useState<'SIMULATED' | 'CLOUD_API' | 'EVOLUTION_API'>('SIMULATED');
  const [displayPhoneNumber, setDisplayPhoneNumber] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [phoneNumberId, setPhoneNumberId] = useState('');
  const [wabaId, setWabaId] = useState('');
  const [accessToken, setAccessToken] = useState('');
  const [evolutionBaseUrl, setEvolutionBaseUrl] = useState('');
  const [evolutionInstance, setEvolutionInstance] = useState('');
  const [evolutionApiKey, setEvolutionApiKey] = useState('');
  const [testingEvolution, setTestingEvolution] = useState(false);

  // Estados E-mail (Brevo)
  const [emailConn, setEmailConn] = useState<any>(null);
  const [emailProvider, setEmailProvider] = useState<'SIMULATED' | 'BREVO'>('SIMULATED');
  const [senderEmail, setSenderEmail] = useState('');
  const [senderName, setSenderName] = useState('');
  const [brevoApiKey, setBrevoApiKey] = useState('');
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
        setProvider(d.provider === 'CLOUD_API' || d.provider === 'EVOLUTION_API' ? d.provider : 'SIMULATED');
        setDisplayPhoneNumber(d.displayPhoneNumber || '');
        setDisplayName(d.displayName || '');
        setPhoneNumberId(d.phoneNumberId || '');
        setWabaId(d.wabaId || '');
        setEvolutionBaseUrl(d.evolutionBaseUrl || '');
        setEvolutionInstance(d.evolutionInstance || '');
      }

      if (emailRes.status === 'fulfilled') {
        const e = emailRes.value.data;
        setEmailConn(e);
        setEmailProvider(e.provider === 'BREVO' ? 'BREVO' : 'SIMULATED');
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
    setErrorMsg(null);

    try {
      const payload: any = {
        provider,
        displayPhoneNumber,
        displayName,
      };

      if (provider === 'CLOUD_API') {
        payload.phoneNumberId = phoneNumberId;
        payload.wabaId = wabaId;
        if (accessToken) payload.accessToken = accessToken;
      }
      if (provider === 'EVOLUTION_API') {
        payload.evolutionBaseUrl = evolutionBaseUrl;
        payload.evolutionInstance = evolutionInstance;
        if (evolutionApiKey) payload.evolutionApiKey = evolutionApiKey;
      }

      const res = await api.put('/whatsapp/connection', payload);
      setConnection(res.data);
      setAccessToken('');
      setEvolutionApiKey('');
      setSuccessMsg('Configurações de WhatsApp salvas com sucesso!');
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || err.message || 'Erro ao salvar conexão.');
    } finally {
      setSaving(false);
    }
  };

  const handleTestEvolution = async () => {
    setTestingEvolution(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const result = await api.post('/whatsapp/evolution/test');
      if (result.data?.success) setSuccessMsg('Conexão Evolution ativa.');
      else setErrorMsg(result.data?.error || 'A instância Evolution não está conectada.');
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || err.message || 'Falha ao testar a Evolution API.');
    } finally {
      setTestingEvolution(false);
    }
  };

  const handleSaveEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      const payload: any = {
        provider: emailProvider,
        senderEmail,
        senderName,
      };
      if (brevoApiKey) payload.apiKey = brevoApiKey;

      const res = await api.put('/email/connection', payload);
      setEmailConn(res.data);
      setBrevoApiKey('');
      setSuccessMsg('Configurações de e-mail salvas com sucesso!');
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || err.message || 'Erro ao salvar e-mail.');
    } finally {
      setSaving(false);
    }
  };

  const handleSendTestEmail = async () => {
    if (!testEmailTo) return;
    setSendingTest(true);
    setErrorMsg(null);
    try {
      const res = await api.post('/email/test', { toEmail: testEmailTo });
      if (res.data?.success) {
        setSuccessMsg(`E-mail de teste enviado para ${testEmailTo}!`);
      } else {
        setErrorMsg(res.data?.error || 'Falha no envio do teste.');
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || err.message || 'Erro ao enviar teste.');
    } finally {
      setSendingTest(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-sm text-[#9AA7B4]">Carregando canais de envio...</div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#E8EDF2]">Canais de Envio</h1>
        <p className="text-sm text-[#9AA7B4] mt-1">
          Configure o modo simulado para testes ou conecte a API oficial da Meta e seu servidor de e-mail.
        </p>
      </div>

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-[#25D366]/10 border border-[#25D366]/30 text-[#25D366] text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm">
          {errorMsg}
        </div>
      )}

      <div className="flex gap-2 border-b border-[#1F2A37] pb-3">
        <button
          onClick={() => setActiveTab('WHATSAPP')}
          className={`min-h-[44px] px-4 rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors ${
            activeTab === 'WHATSAPP'
              ? 'bg-[#25D366] text-[#04130A]'
              : 'bg-[#121923] text-[#9AA7B4] border border-[#1F2A37] hover:text-[#E8EDF2]'
          }`}
        >
          <Smartphone className="w-4 h-4" />
          <span>WhatsApp (Oficial & Simulado)</span>
        </button>
        <button
          onClick={() => setActiveTab('EMAIL')}
          className={`min-h-[44px] px-4 rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors ${
            activeTab === 'EMAIL'
              ? 'bg-[#25D366] text-[#04130A]'
              : 'bg-[#121923] text-[#9AA7B4] border border-[#1F2A37] hover:text-[#E8EDF2]'
          }`}
        >
          <Mail className="w-4 h-4" />
          <span>E-mail (Brevo & Simulado)</span>
        </button>
      </div>

      {activeTab === 'WHATSAPP' ? (
        <form onSubmit={handleSaveWhatsApp} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              type="button"
              onClick={() => setProvider('SIMULATED')}
              className={`text-left p-5 rounded-2xl border transition-colors ${
                provider === 'SIMULATED'
                  ? 'bg-[#121923] border-[#25D366]'
                  : 'bg-[#121923] border-[#1F2A37] hover:border-[#2e3d50]'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <Server className="w-5 h-5 text-[#25D366]" />
                <span className="text-xs font-semibold text-[#9AA7B4]">Testes</span>
              </div>
              <p className="font-display font-bold text-base text-[#E8EDF2]">Modo Simulado</p>
              <p className="text-xs text-[#9AA7B4] mt-1">
                Simula fila, envio, entrega e leitura sem disparar mensagens reais.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setProvider('CLOUD_API')}
              className={`text-left p-5 rounded-2xl border transition-colors ${
                provider === 'CLOUD_API'
                  ? 'bg-[#121923] border-[#25D366]'
                  : 'bg-[#121923] border-[#1F2A37] hover:border-[#2e3d50]'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <Globe className="w-5 h-5 text-[#25D366]" />
                <span className="text-xs font-semibold text-[#25D366]">Produção</span>
              </div>
              <p className="font-display font-bold text-base text-[#E8EDF2]">
                WhatsApp Cloud API (Oficial Meta)
              </p>
              <p className="text-xs text-[#9AA7B4] mt-1">
                Integração oficial da Meta com templates aprovados e webhook de status.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setProvider('EVOLUTION_API')}
              className={`text-left p-5 rounded-2xl border transition-colors ${
                provider === 'EVOLUTION_API'
                  ? 'bg-[#121923] border-amber-400'
                  : 'bg-[#121923] border-[#1F2A37] hover:border-[#2e3d50]'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <Server className="w-5 h-5 text-amber-400" />
                <span className="text-xs font-semibold text-amber-300">Não oficial</span>
              </div>
              <p className="font-display font-bold text-base text-[#E8EDF2]">Evolution API</p>
              <p className="text-xs text-[#9AA7B4] mt-1">
                Conecta uma instância própria. No modo Baileys, ainda há risco de bloqueio do número.
              </p>
            </button>
          </div>

          <div className="rounded-2xl bg-[#121923] border border-[#1F2A37] p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#9AA7B4] mb-1.5">
                  Nome de exibição do negócio
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Ex: Barbearia do Centro"
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#0B0F14] border border-[#1F2A37] text-sm text-[#E8EDF2]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#9AA7B4] mb-1.5">
                  Número do WhatsApp (com DDI)
                </label>
                <input
                  type="tel"
                  value={displayPhoneNumber}
                  onChange={(e) => setDisplayPhoneNumber(e.target.value)}
                  placeholder="5511999990000"
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#0B0F14] border border-[#1F2A37] text-sm text-[#E8EDF2] font-mono"
                />
              </div>
            </div>

            {provider === 'CLOUD_API' && (
              <div className="space-y-4 pt-2 border-t border-[#1F2A37]">
                <div className="p-3.5 rounded-xl bg-[#0B0F14] border border-[#1F2A37] text-xs text-[#9AA7B4] flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#25D366] shrink-0 mt-0.5" />
                  <span>
                    Seu token é criptografado com AES-256-GCM antes de ser salvo no banco. Mensagens iniciadas pela empresa exigem template aprovado pela Meta.
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#9AA7B4] mb-1.5">
                      Phone Number ID (Meta)
                    </label>
                    <input
                      type="text"
                      value={phoneNumberId}
                      onChange={(e) => setPhoneNumberId(e.target.value)}
                      placeholder="Ex: 123456789012345"
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#0B0F14] border border-[#1F2A37] text-sm text-[#E8EDF2] font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#9AA7B4] mb-1.5">
                      WABA ID (WhatsApp Business Account)
                    </label>
                    <input
                      type="text"
                      value={wabaId}
                      onChange={(e) => setWabaId(e.target.value)}
                      placeholder="Ex: 987654321098765"
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#0B0F14] border border-[#1F2A37] text-sm text-[#E8EDF2] font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#9AA7B4] mb-1.5">
                    System User Access Token {connection?.hasAccessToken ? '(já configurado — preencha só para substituir)' : ''}
                  </label>
                  <input
                    type="password"
                    value={accessToken}
                    onChange={(e) => setAccessToken(e.target.value)}
                    placeholder="EAAB..."
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#0B0F14] border border-[#1F2A37] text-sm text-[#E8EDF2] font-mono"
                  />
                </div>
              </div>
            )}

            {provider === 'EVOLUTION_API' && (
              <div className="space-y-4 pt-2 border-t border-[#1F2A37]">
                <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200">
                  A Evolution API com Baileys não é uma integração oficial da Meta. O uso pode violar os termos do WhatsApp e causar bloqueio ou banimento do número. Use apenas contatos com consentimento e respeite pedidos de saída.
                </div>
                {connection?.provider === 'EVOLUTION_API' && connection?.evolutionWebhookUrl && (
                  <div className="p-3.5 rounded-xl bg-[#0B0F14] border border-[#1F2A37] text-xs text-[#9AA7B4] space-y-1">
                    <p className="font-semibold text-[#E8EDF2]">Opt-out automático configurado</p>
                    <p>A instância encaminha mensagens recebidas para este endereço; respostas como SAIR e PARAR removem o contato das próximas campanhas.</p>
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#9AA7B4] mb-1.5">URL base da Evolution API (HTTPS)</label>
                    <input type="url" required value={evolutionBaseUrl} onChange={(e) => setEvolutionBaseUrl(e.target.value)} placeholder="https://evolution.seudominio.com" className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#0B0F14] border border-[#1F2A37] text-sm text-[#E8EDF2] font-mono" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#9AA7B4] mb-1.5">Nome da instância</label>
                    <input type="text" required value={evolutionInstance} onChange={(e) => setEvolutionInstance(e.target.value)} placeholder="minha-instancia" className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#0B0F14] border border-[#1F2A37] text-sm text-[#E8EDF2] font-mono" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#9AA7B4] mb-1.5">API Key {connection?.hasEvolutionApiKey ? '(já configurada — preencha só para substituir)' : ''}</label>
                  <input type="password" value={evolutionApiKey} onChange={(e) => setEvolutionApiKey(e.target.value)} required={!connection?.hasEvolutionApiKey} placeholder="Chave global da Evolution API" className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#0B0F14] border border-[#1F2A37] text-sm text-[#E8EDF2] font-mono" />
                  <p className="text-xs text-[#9AA7B4] mt-1">A chave é criptografada antes de ser salva.</p>
                </div>
                <div className="flex justify-end">
                  <button type="button" onClick={handleTestEvolution} disabled={testingEvolution || connection?.provider !== 'EVOLUTION_API'} className="min-h-[40px] px-4 rounded-xl border border-[#1F2A37] text-sm text-[#E8EDF2] disabled:opacity-50">
                    {testingEvolution ? 'Testando...' : 'Testar conexão'}
                  </button>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <div className="text-xs text-[#9AA7B4] flex items-center gap-2">
                <Radio className="w-4 h-4 text-[#25D366]" />
                <span>Canal ativo: {connection?.provider || 'SIMULATED'}</span>
              </div>
              <button
                type="submit"
                disabled={saving}
                className="min-h-[44px] px-5 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-[#04130A] text-sm font-bold inline-flex items-center gap-2 disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Salvando...' : 'Salvar configurações'}</span>
              </button>
            </div>
          </div>
        </form>
      ) : (
        <div className="space-y-6">
          <form onSubmit={handleSaveEmail} className="rounded-2xl bg-[#121923] border border-[#1F2A37] p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setEmailProvider('SIMULATED')}
                className={`text-left p-4 rounded-xl border ${
                  emailProvider === 'SIMULATED' ? 'border-[#25D366] bg-[#0B0F14]' : 'border-[#1F2A37] bg-[#0B0F14]'
                }`}
              >
                <p className="font-bold text-sm text-[#E8EDF2]">E-mail Simulado</p>
                <p className="text-xs text-[#9AA7B4] mt-1">Apenas para testar campanhas sem envio real.</p>
              </button>
              <button
                type="button"
                onClick={() => setEmailProvider('BREVO')}
                className={`text-left p-4 rounded-xl border ${
                  emailProvider === 'BREVO' ? 'border-[#25D366] bg-[#0B0F14]' : 'border-[#1F2A37] bg-[#0B0F14]'
                }`}
              >
                <p className="font-bold text-sm text-[#E8EDF2]">Brevo (API v3)</p>
                <p className="text-xs text-[#9AA7B4] mt-1">Requer domínio autenticado (SPF, DKIM e DMARC).</p>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#9AA7B4] mb-1.5">
                  Nome do remetente
                </label>
                <input
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Ex: Barbearia do Centro"
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#0B0F14] border border-[#1F2A37] text-sm text-[#E8EDF2]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#9AA7B4] mb-1.5">
                  E-mail remetente autenticado
                </label>
                <input
                  type="email"
                  value={senderEmail}
                  onChange={(e) => setSenderEmail(e.target.value)}
                  placeholder="contato@seudominio.com.br"
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#0B0F14] border border-[#1F2A37] text-sm text-[#E8EDF2]"
                />
              </div>
            </div>

            {emailProvider === 'BREVO' && (
              <div>
                <label className="block text-xs font-semibold text-[#9AA7B4] mb-1.5">
                  Chave de API Brevo {emailConn?.hasApiKey ? '(já configurada — preencha só para substituir)' : ''}
                </label>
                <input
                  type="password"
                  value={brevoApiKey}
                  onChange={(e) => setBrevoApiKey(e.target.value)}
                  placeholder="xkeysib-..."
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#0B0F14] border border-[#1F2A37] text-sm text-[#E8EDF2] font-mono"
                />
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="min-h-[44px] px-5 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-[#04130A] text-sm font-bold inline-flex items-center gap-2 disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Salvando...' : 'Salvar e-mail'}</span>
              </button>
            </div>
          </form>

          <div className="rounded-2xl bg-[#121923] border border-[#1F2A37] p-6 space-y-3">
            <h2 className="font-display font-bold text-base text-[#E8EDF2]">Enviar e-mail de teste</h2>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                value={testEmailTo}
                onChange={(e) => setTestEmailTo(e.target.value)}
                placeholder="seu-email@exemplo.com"
                className="flex-1 min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#0B0F14] border border-[#1F2A37] text-sm text-[#E8EDF2]"
              />
              <button
                type="button"
                onClick={handleSendTestEmail}
                disabled={sendingTest || !testEmailTo}
                className="min-h-[44px] px-5 rounded-xl border border-[#1F2A37] bg-[#0B0F14] hover:border-[#25D366] text-sm font-semibold text-[#E8EDF2] inline-flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Send className="w-4 h-4 text-[#25D366]" />
                <span>{sendingTest ? 'Enviando...' : 'Enviar teste'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
